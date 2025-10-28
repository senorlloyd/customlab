import { Link } from 'react-router-dom';
import { Upload, Target, Truck, Shirt, CheckCircle } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen">
        <section className="relative py-20 px-4 min-h-[320px] flex items-center justify-center">
          {/* Background image */}
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: "url('public/home-bg.jpg')" }}
          />

          {/* Dark overlay so text is readable */}
          <div className="absolute inset-0 bg-black/40" />

          {/* Foreground content */}
          <div className="relative max-w-4xl mx-auto text-center text-white">
            <h1 className="text-5xl sm:text-6xl font-bold mb-6">
              Design your own shirt
            </h1>

            <p className="text-xl mb-8 max-w-2xl mx-auto text-gray-200">
              Upload your art, place it where you want, get an instant quote
            </p>

            <Link
              to="/customize"
              className="inline-block bg-white text-gray-900 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Start Designing →
            </Link>
          </div>
        </section>

      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            How It Works
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
              <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shirt className="w-8 h-8 text-gray-900" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Pick item</h3>
              <p className="text-gray-600">
                Choose our t-shirt, hoodie, or mail us your own blank garment
              </p>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
              <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Upload className="w-8 h-8 text-gray-900" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Upload and position</h3>
              <p className="text-gray-600">
                Upload your artwork and drag, resize, rotate to perfect placement
              </p>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
              <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Truck className="w-8 h-8 text-gray-900" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">We print and ship</h3>
              <p className="text-gray-600">
                Get email confirmation and we'll produce and deliver your custom apparel
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-gray-50 py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Why Us
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg border border-gray-200 p-6 flex items-start gap-4">
              <CheckCircle className="w-6 h-6 text-gray-900 flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">Front / Back / Sleeve printing</h3>
                <p className="text-gray-600">Full control over your customization </p>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6 flex items-start gap-4">
              <CheckCircle className="w-6 h-6 text-gray-900 flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">You can even mail us your own blank</h3>
                <p className="text-gray-600">Have a favorite hoodie? We'll print it for your!</p>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6 flex items-start gap-4">
              <CheckCircle className="w-6 h-6 text-gray-900 flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">Fast digital proof, no guesswork</h3>
                <p className="text-gray-600">See exactly how your design will look before production</p>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6 flex items-start gap-4">
              <Target className="w-6 h-6 text-gray-900 flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">Precision placement tools</h3>
                <p className="text-gray-600">Drag, resize, and rotate to get pixel-perfect positioning</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Gallery
          </h2>

          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">

            {/* Card 1 */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="aspect-square bg-gray-100">
                <img
                  src="public/gallery-front.png"
                  alt="Custom team hoodie example"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4">
                <p className="font-medium text-gray-900">Front Print Sample</p>
                <p className="text-sm text-gray-500">Hoodie Example</p>
              </div>
            </div>

            {/* Card 2 */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="aspect-square bg-gray-100">
                <img
                  src="public/gallery-sleeve.png"
                  alt="Sleeve print sample"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4">
                <p className="font-medium text-gray-900">Sleeve Print Sample</p>
                <p className="text-sm text-gray-500">Hoodie Left sleeve Example</p>
              </div>
            </div>

            {/* Card 3 */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="aspect-square bg-gray-100">
                <img
                  src="public/gallery-back.png"
                  alt="Back print sample"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4">
                <p className="font-medium text-gray-900">Back Print sample</p>
                <p className="text-sm text-gray-500">Hoodie Example</p>
              </div>
            </div>

          </div>
        </div>
      </section>

      <section className="bg-gray-900 text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to create your custom apparel?</h2>
          <p className="text-gray-300 mb-8">Get started in minutes with our easy-to-use designer</p>
          <Link
            to="/customize"
            className="inline-block bg-white text-gray-900 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-gray-100 transition-colors"
          >
            Start Your Design
          </Link>
        </div>
      </section>
    </div>
  );
}
