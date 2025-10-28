export default function Terms() {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto bg-white rounded-lg border border-gray-200 p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Terms of Service</h1>

        <div className="prose prose-gray max-w-none">
          <p className="text-gray-600 mb-4">
            By using Custom Lab's services, you agree to these terms and conditions.
          </p>

          <h2 className="text-xl font-semibold text-gray-900 mt-6 mb-3">1. Artwork Rights</h2>
          <p className="text-gray-600 mb-4">
            You must own or have permission to use any artwork you submit for printing. Custom Lab
            is not responsible for copyright infringement claims related to customer-submitted
            artwork.
          </p>

          <h2 className="text-xl font-semibold text-gray-900 mt-6 mb-3">2. Production Time</h2>
          <p className="text-gray-600 mb-4">
            Standard production time is 7-10 business days after order confirmation and payment.
            This does not include shipping time.
          </p>

          <h2 className="text-xl font-semibold text-gray-900 mt-6 mb-3">3. Customer-Supplied Garments</h2>
          <p className="text-gray-600 mb-4">
            If you mail your own garment, Custom Lab is not liable for damage to special fabrics
            or garments that are not suitable for printing. We recommend cotton or cotton-poly
            blends.
          </p>

          <h2 className="text-xl font-semibold text-gray-900 mt-6 mb-3">4. Pricing</h2>
          <p className="text-gray-600 mb-4">
            All prices shown in the customizer are estimates. Final pricing will be confirmed via
            email before production begins.
          </p>

          <h2 className="text-xl font-semibold text-gray-900 mt-6 mb-3">5. Cancellations</h2>
          <p className="text-gray-600 mb-4">
            Orders may be cancelled before production begins. Once production has started,
            cancellations are not possible.
          </p>
        </div>
      </div>
    </div>
  );
}
