import { Link } from 'react-router-dom';
import { Shirt, DollarSign, Users } from 'lucide-react';

export default function Pricing() {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">PRICING</h1>
          <p className="text-xl text-gray-600">
            No hidden fees. See exactly what you'll pay before you commit.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                <Shirt className="w-6 h-6 text-gray-900" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Our T-Shirt</h2>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-2">$20</div>
            <p className="text-gray-600 text-sm">
              Quality cotton blend, available in multiple sizes
            </p>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                <Shirt className="w-6 h-6 text-gray-900" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Our Hoodie</h2>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-2">$40</div>
            <p className="text-gray-600 text-sm">
              Premium quality, comfortable fit, available in multiple sizes
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Customes Costs</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center py-3 border-b border-gray-100">
              <div>
                <div className="font-semibold text-gray-900">Front Print</div>
                <div className="text-sm text-gray-600">Standard chest placement</div>
              </div>
              <div className="text-xl font-bold text-gray-900">+$8</div>
            </div>

            <div className="flex justify-between items-center py-3 border-b border-gray-100">
              <div>
                <div className="font-semibold text-gray-900">Back Print</div>
                <div className="text-sm text-gray-600">Full back or upper back</div>
              </div>
              <div className="text-xl font-bold text-gray-900">+$8</div>
            </div>

            <div className="flex justify-between items-center py-3">
              <div>
                <div className="font-semibold text-gray-900">Sleeve Print</div>
                <div className="text-sm text-gray-600">Left or right sleeve</div>
              </div>
              <div className="text-xl font-bold text-gray-900">+$6</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Print Size Surcharge</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center py-3 border-b border-gray-100">
              <div>
                <div className="font-semibold text-gray-900">Small Print</div>
                <div className="text-sm text-gray-600">Up to 4" x 4"</div>
              </div>
              <div className="text-xl font-bold text-gray-900">+$0</div>
            </div>

            <div className="flex justify-between items-center py-3 border-b border-gray-100">
              <div>
                <div className="font-semibold text-gray-900">Medium Print</div>
                <div className="text-sm text-gray-600">Up to 8" x 8"</div>
              </div>
              <div className="text-xl font-bold text-gray-900">+$5</div>
            </div>

            <div className="flex justify-between items-center py-3">
              <div>
                <div className="font-semibold text-gray-900">Large Print</div>
                <div className="text-sm text-gray-600">Over 8" x 8"</div>
              </div>
              <div className="text-xl font-bold text-gray-900">+$10</div>
            </div>
          </div>
        </div>

        <div className="bg-blue-50 rounded-lg border border-blue-200 p-8 mb-8">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <DollarSign className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">Bring Your Own Garment</h2>
              <p className="text-gray-700 mb-4">
                Have a favorite hoodie or shirt? Send it to us and we'll print on it!
              </p>
              <div className="bg-white rounded-lg p-4 mb-4">
                <div className="text-2xl font-bold text-gray-900 mb-1">Base: $0</div>
                <p className="text-sm text-gray-600">
                  You only pay for printing costs (placement + size surcharge)
                </p>
              </div>
              <div className="text-sm text-gray-600 space-y-1">
                <p>✓ Cotton or cotton-poly recommended</p>
                <p>✓ Special fabrics printed at your own risk</p>
                <p>✓ We'll provide shipping instructions after quote submission</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gray-900 text-white rounded-lg p-8 mb-8">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-gray-800 rounded-lg flex items-center justify-center flex-shrink-0">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold mb-2">Bulk & Team Orders</h2>
              <p className="text-gray-300 mb-4">
                Need custom apparel for your club, team, or organization? We offer special pricing
                for bulk orders.
              </p>
              <Link
                to="/contact"
                className="inline-block bg-white text-gray-900 px-6 py-2 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
              >
                Contact Us for Bulk Pricing
              </Link>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Example Pricing(not include shipping fees)</h2>
          <div className="space-y-6">
            <div className="border-b border-gray-200 pb-4">
              <div className="font-semibold text-gray-900 mb-2">Custom T-Shirt with Front Print</div>
              <div className="text-sm text-gray-600 space-y-1">
                <div className="flex justify-between">
                  <span>T-Shirt Base:</span>
                  <span>$20</span>
                </div>
                <div className="flex justify-between">
                  <span>Front Placement:</span>
                  <span>+$8</span>
                </div>
                <div className="flex justify-between">
                  <span>Medium Print:</span>
                  <span>+$5</span>
                </div>
                <div className="flex justify-between font-bold text-gray-900 pt-2 border-t">
                  <span>Total:</span>
                  <span>$33</span>
                </div>
              </div>
            </div>

            <div className="border-b border-gray-200 pb-4">
              <div className="font-semibold text-gray-900 mb-2">
                Custom Hoodie with Back Print (x3)
              </div>
              <div className="text-sm text-gray-600 space-y-1">
                <div className="flex justify-between">
                  <span>Hoodie Base:</span>
                  <span>$40</span>
                </div>
                <div className="flex justify-between">
                  <span>Back Placement:</span>
                  <span>+$8</span>
                </div>
                <div className="flex justify-between">
                  <span>Large Print:</span>
                  <span>+$10</span>
                </div>
                <div className="flex justify-between">
                  <span>Quantity:</span>
                  <span>x3</span>
                </div>
                <div className="flex justify-between font-bold text-gray-900 pt-2 border-t">
                  <span>Total:</span>
                  <span>$174</span>
                </div>
              </div>
            </div>

            <div>
              <div className="font-semibold text-gray-900 mb-2">Own Garment with Sleeve Print</div>
              <div className="text-sm text-gray-600 space-y-1">
                <div className="flex justify-between">
                  <span>Your Garment:</span>
                  <span>$0</span>
                </div>
                <div className="flex justify-between">
                  <span>Sleeve Placement:</span>
                  <span>+$6</span>
                </div>
                <div className="flex justify-between">
                  <span>Small Print:</span>
                  <span>+$0</span>
                </div>
                <div className="flex justify-between font-bold text-gray-900 pt-2 border-t">
                  <span>Total:</span>
                  <span>$6</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="text-center mt-12">
          <Link
            to="/customize"
            className="inline-block bg-gray-900 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-gray-800 transition-colors"
          >
            Start Your Design → Customize
          </Link>
        </div>
      </div>
    </div>
  );
}
