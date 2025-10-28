import { useRef, useState, useEffect } from 'react';
import { RotateCw, Move, Scissors } from 'lucide-react';

export interface ArtworkTransform {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
}

export type GarmentType = 'tshirt' | 'hoodie' | 'own';
export type Placement = 'front' | 'back' | 'left-sleeve' | 'right-sleeve';

interface DesignCanvasProps {
  garmentType: GarmentType;
  placement: Placement;

  showArtwork: boolean;

  uploadedImage: string | null;

  transform: ArtworkTransform;
  
  onChangeTransform: (tf: ArtworkTransform) => void;
  onDeleteImage: () => void;

  onImageCropped?: (dataUrl: string) => void;
}

/** ------------------------------
 * Per-garment/per-side print zones
 * (matches your yellow boxes)
 * ------------------------------ */
export const PRINT_ZONE_MAP: Record<
  GarmentType,
  Record<Placement, { x: number; y: number; width: number; height: number }>
> = {
  tshirt: {
    front: { x: 135, y: 160, width: 240, height: 350 },
    back: { x: 135, y: 120, width: 240, height: 350 },
    'left-sleeve': { x: 225, y: 180, width: 80, height: 125 },
    'right-sleeve': { x: 195, y: 180, width: 80, height: 125 },
  },
  hoodie: {
    front: { x: 140, y: 230, width: 220, height: 180 },
    back: { x: 125, y: 225, width: 240, height: 300 },
    'left-sleeve': { x: 210, y: 240, width: 70, height: 310 },
    'right-sleeve': { x: 195, y: 245, width: 70, height: 310 },
  },
  own: {
    front: { x: 80, y: 120, width: 240, height: 280 },
    back: { x: 90, y: 110, width: 230, height: 300 },
    'left-sleeve': { x: 160, y: 140, width: 80, height: 220 },
    'right-sleeve': { x: 160, y: 140, width: 80, height: 220 },
  },
};

export function getActiveZone(
  garmentType: GarmentType,
  placement: Placement
): { x: number; y: number; width: number; height: number } {
  const byGarment = PRINT_ZONE_MAP[garmentType] || PRINT_ZONE_MAP['tshirt'];
  return byGarment[placement] || byGarment['front'];
}

export default function DesignCanvas({
  garmentType,
  placement,
  showArtwork,
  uploadedImage,
  transform,
  onChangeTransform,
  onDeleteImage,
  onImageCropped,
}: DesignCanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const zone = getActiveZone(garmentType, placement);

  // selection / transform states
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [isRotating, setIsRotating] = useState(false);
  const [isSelected, setIsSelected] = useState(false);

  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [resizeStart, setResizeStart] = useState({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  });
  const [rotateStart, setRotateStart] = useState<{
    baseRotation: number;
    startAngle: number;
    centerX: number;
    centerY: number;
    shouldSnap: boolean;
  } | null>(null);

  /** ---------- Inline crop mode (Canva-style) ---------- */
  const [cropMode, setCropMode] = useState(false);
  const [imgNatural, setImgNatural] = useState<{ w: number; h: number } | null>(
    null
  );

  // crop viewport relative to the artwork frame
  // tx/ty = top-left of the image inside the frame, scale = zoom factor
  const [crop, setCrop] = useState<{ tx: number; ty: number; scale: number }>({
    tx: 0,
    ty: 0,
    scale: 1,
  });
  const [isPanningCrop, setIsPanningCrop] = useState(false);
  const [panStart, setPanStart] = useState<{ x: number; y: number; tx: number; ty: number }>({
    x: 0,
    y: 0,
    tx: 0,
    ty: 0,
  });

  // Load natural image size when image changes
  useEffect(() => {
    if (!uploadedImage) {
      setImgNatural(null);
      return;
    }
    const img = new Image();
    img.onload = () => setImgNatural({ w: img.naturalWidth, h: img.naturalHeight });
    img.src = uploadedImage;
  }, [uploadedImage]);

  // Enter crop mode (double-click or button)
  const enterCropMode = () => {
    if (!uploadedImage || !imgNatural) return;
    // fit-cover initial
    const minScale = Math.max(transform.width / imgNatural.w, transform.height / imgNatural.h);
    const wScaled = imgNatural.w * minScale;
    const hScaled = imgNatural.h * minScale;
    setCrop({
      scale: minScale,
      tx: (transform.width - wScaled) / 2,
      ty: (transform.height - hScaled) / 2,
    });
    setCropMode(true);
    setIsSelected(true);
  };

  const clampCrop = (tx: number, ty: number, scale: number) => {
    if (!imgNatural) return { tx, ty, scale };
    const minScale = Math.max(transform.width / imgNatural.w, transform.height / imgNatural.h);
    const s = Math.max(minScale, Math.min(scale, 8)); // clamp zoom
    const maxTx = 0;
    const minTx = transform.width - imgNatural.w * s;
    const maxTy = 0;
    const minTy = transform.height - imgNatural.h * s;
    return {
      scale: s,
      tx: Math.min(maxTx, Math.max(minTx, tx)),
      ty: Math.min(maxTy, Math.max(minTy, ty)),
    };
  };

  const commitCrop = async () => {
    if (!uploadedImage || !imgNatural || !onImageCropped) {
      setCropMode(false);
      return;
    }
    // map frame -> source pixels
    const sx = Math.max(0, (-crop.tx) / crop.scale);
    const sy = Math.max(0, (-crop.ty) / crop.scale);
    const sw = Math.min(imgNatural.w - sx, transform.width / crop.scale);
    const sh = Math.min(imgNatural.h - sy, transform.height / crop.scale);

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(sw);
    canvas.height = Math.round(sh);
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setCropMode(false);
      return;
    }

    // draw the currently visible region into a new PNG
    await new Promise<void>((resolve) => {
      const srcImg = new Image();
      srcImg.onload = () => {
        ctx.drawImage(srcImg, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
        resolve();
      };
      srcImg.src = uploadedImage;
    });

    const dataUrl = canvas.toDataURL('image/png');
    onImageCropped(dataUrl);
    setCropMode(false);
  };

  // cancel crop (Esc)
  const cancelCrop = () => setCropMode(false);

  /** ---------- Transform handlers (disabled during crop) ---------- */
  const handleMouseDownOnCanvasBg = (e: React.MouseEvent) => {
    // in crop mode: clicking background commits crop
    if (cropMode) {
      commitCrop();
      return;
    }
    if (e.target === canvasRef.current) setIsSelected(false);
  };

  const handleMouseDownDrag = (e: React.MouseEvent) => {
    if (cropMode) return;
    e.preventDefault();
    setIsSelected(true);
    setIsDragging(true);
    setDragStart({ x: e.clientX - transform.x, y: e.clientY - transform.y });
  };

  const handleMouseDownResize = (e: React.MouseEvent) => {
    if (cropMode) return;
    e.preventDefault();
    e.stopPropagation();
    setIsSelected(true);
    setIsResizing(true);
    setResizeStart({
      x: e.clientX,
      y: e.clientY,
      width: transform.width,
      height: transform.height,
    });
  };

  const handleMouseDownRotate = (e: React.MouseEvent) => {
    if (cropMode) return;
    e.preventDefault();
    e.stopPropagation();
    setIsSelected(true);
    const centerX = transform.x + transform.width / 2;
    const centerY = transform.y + transform.height / 2;
    const startAngleDeg = (Math.atan2(e.clientY - centerY, e.clientX - centerX) * 180) / Math.PI;
    setRotateStart({
      baseRotation: transform.rotation,
      startAngle: startAngleDeg,
      centerX,
      centerY,
      shouldSnap: e.shiftKey,
    });
    setIsRotating(true);
  };

  // delete key
  useEffect(() => {
    if (!isSelected || !uploadedImage) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        onDeleteImage();
        setIsSelected(false);
      } else if (e.key === 'Escape' && cropMode) {
        e.preventDefault();
        cancelCrop();
      } else if ((e.key === 'Enter' || e.key === 'NumpadEnter') && cropMode) {
        e.preventDefault();
        commitCrop();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isSelected, uploadedImage, cropMode, onDeleteImage]);

  // mouse move/up for transform
  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      if (cropMode) return; // transforms disabled while cropping
      if (isDragging) {
        let newX = e.clientX - dragStart.x;
        let newY = e.clientY - dragStart.y;
        newX = Math.max(zone.x, Math.min(newX, zone.x + zone.width - transform.width));
        newY = Math.max(zone.y, Math.min(newY, zone.y + zone.height - transform.height));
        onChangeTransform({ ...transform, x: newX, y: newY });
      } else if (isResizing) {
        const deltaX = e.clientX - resizeStart.x;
        const deltaY = e.clientY - resizeStart.y;
        const delta = Math.max(deltaX, deltaY);
        let newWidth = Math.max(40, resizeStart.width + delta);
        let newHeight = Math.max(40, resizeStart.height + delta);
        if (transform.x + newWidth > zone.x + zone.width) newWidth = zone.x + zone.width - transform.x;
        if (transform.y + newHeight > zone.y + zone.height) newHeight = zone.y + zone.height - transform.y;
        onChangeTransform({ ...transform, width: newWidth, height: newHeight });
      } else if (isRotating && rotateStart) {
        const ang = (Math.atan2(e.clientY - rotateStart.centerY, e.clientX - rotateStart.centerX) * 180) / Math.PI;
        let next = rotateStart.baseRotation + (ang - rotateStart.startAngle) * 0.5; // dampen
        // snap to 15°
        if (rotateStart.shouldSnap) {
          const near = Math.round(next / 15) * 15;
          if (Math.abs(near - next) <= 4) next = near;
        }
        // normalize
        while (next > 180) next -= 360;
        while (next < -180) next += 360;
        onChangeTransform({ ...transform, rotation: next });
      }
    };
    const handleUp = () => {
      setIsDragging(false);
      setIsResizing(false);
      setIsRotating(false);
      setRotateStart(null);
    };
    if (isDragging || isResizing || isRotating) {
      window.addEventListener('mousemove', handleMove);
      window.addEventListener('mouseup', handleUp);
      return () => {
        window.removeEventListener('mousemove', handleMove);
        window.removeEventListener('mouseup', handleUp);
      };
    }
  }, [isDragging, isResizing, isRotating, dragStart, resizeStart, rotateStart, transform, zone, onChangeTransform, cropMode]);

  /** ---------- Crop interactions (pan/zoom) ---------- */
  const handleCropMouseDown = (e: React.MouseEvent) => {
    if (!cropMode) return;
    e.preventDefault();
    e.stopPropagation();
    setIsPanningCrop(true);
    setPanStart({ x: e.clientX, y: e.clientY, tx: crop.tx, ty: crop.ty });
  };

  useEffect(() => {
    if (!cropMode || !isPanningCrop) return;
    const move = (e: MouseEvent) => {
      const { tx, ty, scale } = crop;
      const next = clampCrop(panStart.tx + (e.clientX - panStart.x), panStart.ty + (e.clientY - panStart.y), scale);
      setCrop(next);
    };
    const up = () => setIsPanningCrop(false);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
    };
  }, [cropMode, isPanningCrop, crop, panStart]);

  const handleCropWheel: React.WheelEventHandler<HTMLDivElement> = (e) => {
    if (!cropMode || !imgNatural) return;
    e.preventDefault();
    e.stopPropagation();

    const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
    const px = e.clientX - rect.left; // pointer inside frame
    const py = e.clientY - rect.top;

    const factor = e.shiftKey ? 0.001 : 0.0025; // slower with shift
    const newScaleRaw = crop.scale * (1 - e.deltaY * factor);

    // zoom around pointer -> adjust tx,ty so the pixel under cursor stays put
    const beforeX = (px - crop.tx) / crop.scale;
    const beforeY = (py - crop.ty) / crop.scale;

    const clamped = clampCrop(crop.tx, crop.ty, newScaleRaw);
    let tx = px - beforeX * clamped.scale;
    let ty = py - beforeY * clamped.scale;

    const final = clampCrop(tx, ty, clamped.scale);
    setCrop(final);
  };

  // double-click artwork -> enter crop
  const handleDoubleClickArtwork = () => {
    if (!cropMode) enterCropMode();
  };

  // helper: reset placement
  const handleReset = () => {
    const base = Math.min(zone.width, zone.height) * 0.5;
    const w = base;
    const h = base;
    const x = zone.x + zone.width / 2 - w / 2;
    const y = zone.y + zone.height / 2 - h / 2;
    onChangeTransform({ x, y, width: w, height: h, rotation: 0 });
  };

  const getMockupImageUrl = () => {
    const base = garmentType === 'hoodie' ? 'hoodie' : 't-shirt';
    if (placement === 'front') return `/${base}-front.png`;
    if (placement === 'back') return `/${base}-back.png`;
    if (placement === 'left-sleeve') return base === 'hoodie' ? '/hoodie-sleeve-left.png' : '/t-shirt-left-sleeve.png';
    return base === 'hoodie' ? '/hoodie-sleeve-right.png' : '/t-shirt-right-sleeve.png';
  };

  return (
    <div className="space-y-4">
      <div
        ref={canvasRef}
        className="relative w-full aspect-[3/4] bg-gray-100 rounded-lg border-2 border-gray-300 overflow-hidden select-none"
        style={{ touchAction: 'none' }}
        onMouseDown={handleMouseDownOnCanvasBg}
      >
        {/* Garment mockup */}
        <div className="absolute inset-0 pointer-events-none select-none">
          <img
            src={getMockupImageUrl()}
            alt="Garment mockup"
            className="w-full h-full object-contain opacity-90"
            draggable={false}
          />
        </div>

        {/* Active print zone */}
        <div
          className="absolute border-2 border-dashed border-blue-400 bg-blue-50/10"
          style={{ left: zone.x, top: zone.y, width: zone.width, height: zone.height }}
        >
          <div className="absolute top-2 left-2 text-[10px] text-blue-600 font-medium bg-white px-2 py-1 rounded shadow">
            Print Zone
          </div>
        </div>

        {/* Artwork block */}
        {showArtwork && uploadedImage && (
          <div
            className={`absolute bg-white shadow-lg ${isSelected ? 'border-2 border-blue-500' : 'border-2 border-transparent'}`}
            style={{
              left: transform.x,
              top: transform.y,
              width: transform.width,
              height: transform.height,
              transform: `rotate(${transform.rotation}deg)`,
              transformOrigin: 'center',
              cursor: cropMode ? 'default' : 'move',
            }}
            onMouseDown={handleMouseDownDrag}
            onDoubleClick={handleDoubleClickArtwork}
          >
            {/* Image layer */}
            {!cropMode && (
              <img
                src={uploadedImage}
                alt="Uploaded design"
                className="w-full h-full object-contain pointer-events-none select-none"
                draggable={false}
              />
            )}

            {/* Crop layer (pan/zoom inside fixed frame) */}
            {cropMode && (
              <div
                className="relative w-full h-full overflow-hidden bg-black/5"
                onWheel={handleCropWheel}
                onMouseDown={handleCropMouseDown}
                title="Drag to reposition. Scroll to zoom. Click outside to apply."
              >
                <img
                  src={uploadedImage}
                  alt="Cropping"
                  draggable={false}
                  className="absolute select-none pointer-events-none"
                  style={{
                    left: crop.tx,
                    top: crop.ty,
                    width: imgNatural ? imgNatural.w * crop.scale : undefined,
                    height: imgNatural ? imgNatural.h * crop.scale : undefined,
                  }}
                />
                {/* subtle mask + tip */}
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/60 text-white text-[10px] px-2 py-1 rounded">
                    Drag to move • Scroll to zoom • Click outside to apply • Esc to cancel
                  </div>
                </div>
              </div>
            )}

            {/* Controls shown only when NOT cropping */}
            {!cropMode && (
              <>
                {/* resize handle */}
                <div
                  className="absolute -bottom-2 -right-2 w-6 h-6 bg-blue-500 rounded-full cursor-se-resize flex items-center justify-center hover:bg-blue-600"
                  onMouseDown={handleMouseDownResize}
                >
                  <div className="w-3 h-3 border-2 border-white rounded-sm" />
                </div>

                {/* rotate handle */}
                <div
                  className="absolute -top-8 left-1/2 -translate-x-1/2 w-8 h-8 bg-green-500 rounded-full cursor-pointer flex items-center justify-center hover:bg-green-600"
                  onMouseDown={handleMouseDownRotate}
                  title="Drag to rotate. Hold Shift when you START dragging to snap angles."
                >
                  <RotateCw className="w-4 h-4 text-white" />
                </div>

                {/* drag hint */}
                <div className="absolute -top-8 -left-8 bg-gray-900 text-white text-[10px] px-2 py-1 rounded flex items-center gap-1 shadow">
                  <Move className="w-3 h-3" />
                  Drag
                </div>

                {/* delete hint */}
                {isSelected && (
                  <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-black/70 text-white text-[10px] px-2 py-1 rounded shadow whitespace-nowrap">
                    Press Delete ⌫ to remove • Double-click to crop
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* empty-state hint */}
        {(!showArtwork || !uploadedImage) && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
            <div className="text-center text-gray-400">
              <p className="text-lg font-medium">No artwork on this side yet</p>
              <p className="text-sm">Upload or enable artwork to place it</p>
            </div>
          </div>
        )}
      </div>

      {/* Action row under canvas */}
      {uploadedImage && (
        <div className="flex flex-col sm:flex-row gap-2">
          <button
            onClick={handleReset}
            className="flex-1 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 text-sm"
          >
            <RotateCw className="w-4 h-4" />
            Reset Placement
          </button>

          <button
            onClick={() => (cropMode ? commitCrop() : enterCropMode())}
            className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors text-sm flex items-center justify-center gap-2 ${
              cropMode ? 'bg-gray-900 text-white hover:bg-gray-800' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
            title="Double-click the image to crop too"
          >
            <Scissors className="w-4 h-4" />
            {cropMode ? 'Done' : 'Crop'}
          </button>

          <button
            onClick={() => {
              onDeleteImage();
              setIsSelected(false);
              setCropMode(false);
            }}
            className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors text-sm"
          >
            Remove Artwork
          </button>
        </div>
      )}
    </div>
  );
}
