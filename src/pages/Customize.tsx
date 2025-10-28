
import { useState, useRef } from 'react';
import { Upload, DollarSign, Send } from 'lucide-react';

import DesignCanvas, {
  ArtworkTransform,
  GarmentType,
  Placement,
  getActiveZone,
} from '../components/DesignCanvas';

// human-friendly labels for each side
const PLACEMENT_LABELS: Record<Placement, string> = {
  front: 'Front',
  back: 'Back',
  'left-sleeve': 'Left Sleeve',
  'right-sleeve': 'Right Sleeve',
};

// helper: given a garmentType + side, return a nice default transform
// centered in that side's print zone, ~50% of the zone size
function makeDefaultTransform(
  garmentType: GarmentType,
  placement: Placement
): ArtworkTransform {
  const zone = getActiveZone(garmentType, placement);
  const baseSize = Math.min(zone.width, zone.height) * 0.5;
  const w = baseSize;
  const h = baseSize;
  const x = zone.x + zone.width / 2 - w / 2;
  const y = zone.y + zone.height / 2 - h / 2;
  return {
    x,
    y,
    width: w,
    height: h,
    rotation: 0,
  };
}

// builds the full record for all sides for a given garmentType
function makeInitialTransforms(garmentType: GarmentType) {
  const placements: Placement[] = [
    'front',
    'back',
    'left-sleeve',
    'right-sleeve',
  ];
  const out: Record<Placement, ArtworkTransform> = {} as any;
  for (const p of placements) {
    out[p] = makeDefaultTransform(garmentType, p);
  }
  return out;
}

// normalize a side's transform to % inside that side's zone
function normalizeTransformForSide(
  garmentType: GarmentType,
  placement: Placement,
  tf: ArtworkTransform
) {
  const zone = getActiveZone(garmentType, placement);
  return {
    relX: (tf.x - zone.x) / zone.width,
    relY: (tf.y - zone.y) / zone.height,
    relW: tf.width / zone.width,
    relH: tf.height / zone.height,
    rotation: tf.rotation,
  };
}

export default function Customize() {
  // garment type they want us to print on
  const [garmentType, setGarmentType] = useState<GarmentType>('tshirt');

  // which side we're editing / previewing right now
  const [viewMode, setViewMode] = useState<Placement>('front');

  // which placement is the "main placement" for pricing
  const [placement, setPlacement] = useState<Placement>('front');

  // per-side transforms (position/size/rotation in canvas px)
  const [transformsByPlacement, setTransformsByPlacement] = useState<
    Record<Placement, ArtworkTransform>
  >(makeInitialTransforms('tshirt'));

  // whether that side is "enabled / to be printed"
  const [activeByPlacement, setActiveByPlacement] = useState<
    Record<Placement, boolean>
  >({
    front: false,
    back: false,
    'left-sleeve': false,
    'right-sleeve': false,
  });

  // each side's artwork: data URL + filename
  const [artByPlacement, setArtByPlacement] = useState<
    Record<
      Placement,
      {
        image: string | null;
        fileName: string | null;
      }
    >
  >({
    front: { image: null, fileName: null },
    back: { image: null, fileName: null },
    'left-sleeve': { image: null, fileName: null },
    'right-sleeve': { image: null, fileName: null },
  });

  // ref for <input type="file" />
  const fileInputRef = useRef<HTMLInputElement>(null);

  // quantity / misc notes
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');

  // modals for submit flow
  const [showSubmitForm, setShowSubmitForm] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // customer info for final submit
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [localPickup, setLocalPickup] = useState(false);

  // ----------------------------
  // Upload / remove artwork
  // ----------------------------

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;

      // put this image ONLY on the current side
      setArtByPlacement((prev) => ({
        ...prev,
        [viewMode]: {
          image: dataUrl,
          fileName: file.name,
        },
      }));

      // if this side didn't have art yet, drop/center a fresh transform
      setTransformsByPlacement((prev) => ({
        ...prev,
        [viewMode]: makeDefaultTransform(garmentType, viewMode),
      }));

      // turn that side ON for printing
      setActiveByPlacement((prev) => ({
        ...prev,
        [viewMode]: true,
      }));
    };

    reader.readAsDataURL(file);

    // allow same file re-upload later
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveArtwork = () => {
    // remove JUST the artwork for this side
    setArtByPlacement((prev) => ({
      ...prev,
      [viewMode]: { image: null, fileName: null },
    }));

    // also turn that side off
    setActiveByPlacement((prev) => ({
      ...prev,
      [viewMode]: false,
    }));
  };

  // when DesignCanvas finishes a crop and returns new dataUrl
  const handleImageCropped = (dataUrl: string) => {
    setArtByPlacement((prev) => ({
      ...prev,
      [viewMode]: {
        ...prev[viewMode],
        image: dataUrl,
      },
    }));
  };

  // ----------------------------
  // Transform / side toggles
  // ----------------------------

  const handleTransformChange = (newTf: ArtworkTransform) => {
    setTransformsByPlacement((prev) => ({
      ...prev,
      [viewMode]: newTf,
    }));
  };

  const toggleActiveForCurrentSide = (checked: boolean) => {
    setActiveByPlacement((prev) => ({
      ...prev,
      [viewMode]: checked,
    }));
  };

  // ----------------------------
  // Pricing
  // ----------------------------

  const calculatePrice = () => {
    // base garment price
    let basePrice = 0;
    switch (garmentType) {
      case 'hoodie':
        basePrice = 40;
        break;
      case 'tshirt':
        basePrice = 20;
        break;
      case 'own':
        basePrice = 0;
        break;
    }

    // main placement cost
    let placementCost = 0;
    if (placement === 'front' || placement === 'back') {
      placementCost = 8;
    } else {
      placementCost = 6;
    }

    // figure size surcharge from the side we're currently editing
    const tf = transformsByPlacement[viewMode];
    const artworkSize = Math.max(tf.width, tf.height);

    let sizeSurcharge = 0;
    if (artworkSize < 100) {
      sizeSurcharge = 0;
    } else if (artworkSize < 180) {
      sizeSurcharge = 5;
    } else {
      sizeSurcharge = 10;
    }

    const subtotal = basePrice + placementCost + sizeSurcharge;
    const total = subtotal * quantity;

    return {
      basePrice,
      placementCost,
      sizeSurcharge,
      subtotal,
      total,
      printSize:
        artworkSize < 100
          ? 'Small'
          : artworkSize < 180
          ? 'Medium'
          : 'Large',
    };
  };

  const pricing = calculatePrice();

  // ----------------------------
  // Helpers
  // ----------------------------

  const getGarmentLabel = () => {
    switch (garmentType) {
      case 'hoodie':
        return 'Our Hoodie';
      case 'tshirt':
        return 'Our T-Shirt';
      case 'own':
        return 'Customer-Supplied Garment';
    }
  };

  const getPlacementLabel = (p: Placement) => PLACEMENT_LABELS[p];

  const hasAnyArtwork = Object.values(artByPlacement).some(
    (side) => side.image
  );

  const handleSubmitForQuote = () => {
    if (!hasAnyArtwork) {
      alert('Please upload at least one design first.');
      return;
    }
    setShowSubmitForm(true);
  };

  // normalize and collect side data for the email payload
  const gatherSidesPayload = () => {
    const placements: Placement[] = [
      'front',
      'back',
      'left-sleeve',
      'right-sleeve',
    ];
    const sides: Record<
      Placement,
      {
        active: boolean;
        fileName: string | null;
        pixelTransform: ArtworkTransform;
        normalizedTransform: ReturnType<typeof normalizeTransformForSide>;
      }
    > = {} as any;

    for (const p of placements) {
      const tf = transformsByPlacement[p];
      sides[p] = {
        active: activeByPlacement[p],
        fileName: artByPlacement[p].fileName,
        pixelTransform: tf,
        normalizedTransform: normalizeTransformForSide(
          garmentType,
          p,
          tf
        ),
      };
    }

    return sides;
  };

  // final submit -> send to backend
  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      garment: garmentType,
      placement, // "main" placement for pricing
      quantity,
      notes,

      sides: gatherSidesPayload(),

      priceEstimate: pricing.total,

      customer: {
        name: customerName,
        email: customerEmail,
        shippingAddress,
        localPickup,
      },

      timestamp: new Date().toISOString(),
    };

    try {
      const res = await fetch('http://localhost:4000/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.ok) {
        setShowSubmitForm(false);
        setShowSuccessModal(true);

        // clear just the contact bits
        setCustomerName('');
        setCustomerEmail('');
        setShippingAddress('');
        setLocalPickup(false);
      } else {
        alert("We couldn't submit your request. Please try again.");
      }
    } catch (err) {
      console.error('Error submitting quote:', err);
      alert('Something went wrong. Please try again.');
    }
  };

  // ----------------------------
  // Render
  // ----------------------------

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Customize Your Apparel
        </h1>

        <div className="grid lg:grid-cols-12 gap-6">
          {/* LEFT: Controls panel */}
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Controls
              </h2>

              <div className="space-y-4 text-sm">
                {/* Garment Source */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Garment Source
                  </label>
                  <select
                    value={garmentType}
                    onChange={(e) => {
                      const next = e.target.value as GarmentType;
                      setGarmentType(next);

                      // optional: if you want to re-center transforms
                      // when switching garment type, uncomment:
                      // setTransformsByPlacement(makeInitialTransforms(next));
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                  >
                    <option value="tshirt">Our T-Shirt (base $20)</option>
                    <option value="hoodie">Our Hoodie (base $40)</option>
                    <option value="own">
                      I will mail my own clothing (base $0)
                    </option>
                  </select>

                  {garmentType === 'own' && (
                    <p className="mt-2 text-xs text-gray-600 bg-blue-50 p-2 rounded">
                      You'll ship us your own blank; cotton or 80/20
                      cotton-poly recommended
                    </p>
                  )}
                </div>

                {/* Print Placement (for pricing) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Print Placement
                  </label>
                  <select
                    value={placement}
                    onChange={(e) =>
                      setPlacement(e.target.value as Placement)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                  >
                    <option value="front">Front</option>
                    <option value="back">Back</option>
                    <option value="left-sleeve">Left Sleeve</option>
                    <option value="right-sleeve">Right Sleeve</option>
                  </select>
                </div>

                {/* Upload artwork for CURRENT side */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Artwork for {PLACEMENT_LABELS[viewMode]}
                  </label>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/svg+xml"
                    onChange={handleFileUpload}
                    className="hidden"
                  />

                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full px-4 py-3 bg-gray-900 text-white rounded-lg font-medium hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
                    >
                      <Upload className="w-4 h-4" />
                      {artByPlacement[viewMode].image
                        ? 'Change Artwork'
                        : 'Upload Artwork'}
                    </button>

                    {artByPlacement[viewMode].image && (
                      <button
                        onClick={handleRemoveArtwork}
                        className="w-full px-4 py-2 bg-red-600 text-white text-sm rounded-lg font-medium hover:bg-red-700 transition-colors"
                      >
                        Remove Artwork for {PLACEMENT_LABELS[viewMode]}
                      </button>
                    )}
                  </div>

                  <p className="mt-2 text-[11px] leading-snug text-gray-500">
                    PNG, JPG, or SVG. You must own the rights to this artwork.
                  </p>
                  <p className="mt-1 text-[11px] leading-snug text-red-600">
                    No copyrighted anime logos, designer brands, etc.
                  </p>

                  {/* Summary of all sides' uploads */}
                  <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-3">
                    <p className="text-[11px] font-semibold text-gray-700 mb-2">
                      Uploaded Designs
                    </p>
                    {(Object.keys(PLACEMENT_LABELS) as Placement[]).map(
                      (side) => (
                        <div
                          key={side}
                          className="flex justify-between text-[11px] mb-1 last:mb-0"
                        >
                          <span className="text-gray-600">
                            {PLACEMENT_LABELS[side]}:
                          </span>
                          {artByPlacement[side].image ? (
                            <span className="text-gray-900 font-medium truncate max-w-[120px]">
                              {artByPlacement[side].fileName || 'Uploaded'}
                            </span>
                          ) : (
                            <span className="text-gray-400">No image</span>
                          )}
                        </div>
                      )
                    )}
                  </div>
                </div>

                {/* Quantity */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quantity
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) =>
                      setQuantity(
                        Math.max(1, parseInt(e.target.value) || 1)
                      )
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                  />
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Production Notes (optional)
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g., Move design higher, Use puff ink..."
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent resize-none text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Side selector */}
            <div className="bg-white rounded-lg border border-gray-200 p-4 text-sm">
              <h3 className="font-semibold text-gray-900 mb-2">
                Design Sides
              </h3>
              {(Object.keys(PLACEMENT_LABELS) as Placement[]).map((side) => (
                <button
                  key={side}
                  onClick={() => setViewMode(side)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded mb-1 transition-colors ${
                    viewMode === side
                      ? 'bg-gray-900 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <span>{PLACEMENT_LABELS[side]}</span>
                  <span className="text-[10px] opacity-70 flex items-center gap-1">
                    {activeByPlacement[side] ? (
                      <span>ON</span>
                    ) : (
                      <span>OFF</span>
                    )}
                    {artByPlacement[side].image ? (
                      <span className="text-green-600 font-medium">●</span>
                    ) : (
                      <span className="text-gray-400 font-medium">○</span>
                    )}
                  </span>
                </button>
              ))}
              <p className="text-[11px] text-gray-500 mt-2 leading-snug">
                Pick which side you’re editing in preview.
              </p>
            </div>
          </div>

          {/* MIDDLE: Live Preview / Canvas */}
          <div className="lg:col-span-6 space-y-4">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  Live Preview
                </h2>
                <div className="flex gap-2">
                  <button
                    onClick={() => setViewMode('front')}
                    className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                      viewMode === 'front'
                        ? 'bg-gray-900 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Front
                  </button>
                  <button
                    onClick={() => setViewMode('back')}
                    className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                      viewMode === 'back'
                        ? 'bg-gray-900 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Back
                  </button>
                  <button
                    onClick={() => setViewMode('left-sleeve')}
                    className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                      viewMode === 'left-sleeve'
                        ? 'bg-gray-900 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Sleeve
                  </button>
                </div>
              </div>

              <DesignCanvas
                garmentType={garmentType}
                placement={viewMode}
                uploadedImage={artByPlacement[viewMode].image}
                transform={transformsByPlacement[viewMode]}
                showArtwork={
                  !!artByPlacement[viewMode].image &&
                  activeByPlacement[viewMode]
                }
                onChangeTransform={handleTransformChange}
                onDeleteImage={handleRemoveArtwork}
                onImageCropped={handleImageCropped}
              />

              {/* toggle whether we actually print this side */}
              <div className="mt-4 flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  id="sideEnabled"
                  className="w-4 h-4 rounded border-gray-300 text-gray-900 focus:ring-gray-900"
                  checked={activeByPlacement[viewMode]}
                  onChange={(e) =>
                    toggleActiveForCurrentSide(e.target.checked)
                  }
                  disabled={!artByPlacement[viewMode].image}
                />
                <label
                  htmlFor="sideEnabled"
                  className="text-gray-700 select-none"
                >
                  Apply artwork on this side
                </label>
              </div>
            </div>
          </div>

          {/* RIGHT: Quote Summary / Submit */}
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm text-sm">
              <div className="flex items-center gap-2 mb-4">
                <DollarSign className="w-5 h-5 text-gray-900" />
                <h2 className="text-lg font-semibold text-gray-900">
                  Quote Summary
                </h2>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Item:</span>
                  <span className="font-medium text-gray-900">
                    {getGarmentLabel()}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-600">Placement (main):</span>
                  <span className="font-medium text-gray-900">
                    {getPlacementLabel(placement)}
                  </span>
                </div>

                {artByPlacement[viewMode].image && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Print Size:</span>
                    <span className="font-medium text-gray-900">
                      {pricing.printSize}
                    </span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span className="text-gray-600">Quantity:</span>
                  <span className="font-medium text-gray-900">
                    {quantity}
                  </span>
                </div>

                <div className="border-t border-gray-200 pt-3 mt-3 space-y-1 text-xs text-gray-500">
                  <div className="flex justify-between">
                    <span>Base:</span>
                    <span>${pricing.basePrice}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Placement:</span>
                    <span>+${pricing.placementCost}</span>
                  </div>
                  {artByPlacement[viewMode].image && (
                    <div className="flex justify-between">
                      <span>Size surcharge:</span>
                      <span>+${pricing.sizeSurcharge}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="border-t border-gray-200 pt-3 mt-3">
                <div className="flex justify-between text-lg font-bold text-gray-900">
                  <span>Estimate:</span>
                  <span>${pricing.total}</span>
                </div>
              </div>

              <p className="text-[11px] text-gray-500 mt-4 pt-4 border-t border-gray-200 leading-snug">
                This is an estimate. Final price will be confirmed by email
                before production.
              </p>

              <button
                onClick={handleSubmitForQuote}
                disabled={!hasAnyArtwork}
                className="w-full mt-6 px-4 py-3 bg-gray-900 text-white rounded-lg font-semibold hover:bg-gray-800 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm"
              >
                <Send className="w-4 h-4" />
                Submit for Quote
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL: customer info form */}
      {showSubmitForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              Submit Your Design
            </h3>
            <form onSubmit={handleFinalSubmit} className="space-y-4 text-sm">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Your Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Shipping Address *
                </label>
                <textarea
                  required={!localPickup}
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent resize-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="localPickup"
                  checked={localPickup}
                  onChange={(e) => setLocalPickup(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 text-gray-900 focus:ring-gray-900"
                />
                <label htmlFor="localPickup" className="text-sm text-gray-700">
                  I prefer local pickup
                </label>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowSubmitForm(false)}
                  className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-gray-900 text-white rounded-lg font-medium hover:bg-gray-800 transition-colors"
                >
                  Confirm Submit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: success message */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-8 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Send className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              Your order is submitted successfully
            </h3>
            <p className="text-gray-600 mb-6">
              We will contact you soon!
            </p>
            <button
              onClick={() => setShowSuccessModal(false)}
              className="px-6 py-3 bg-gray-900 text-white rounded-lg font-medium hover:bg-gray-800 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
