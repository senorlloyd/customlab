import { useState } from 'react';
import { ChevronDown, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

interface FAQItemProps {
  question: string;
  answer: string;
  isOpen: boolean;
  onClick: () => void;
}

function FAQItem({ question, answer, isOpen, onClick }: FAQItemProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <button
        onClick={onClick}
        className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
      >
        <span className="font-semibold text-gray-900">{question}</span>
        <ChevronDown
          className={`w-5 h-5 text-gray-500 transition-transform ${
            isOpen ? 'transform rotate-180' : ''
          }`}
        />
      </button>
      {isOpen && (
        <div className="px-6 pb-4 text-gray-600">
          {answer}
        </div>
      )}
    </div>
  );
}

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      question: 'Can I send my own hoodie?',
      answer:
        "Yes! Pick 'I will mail my own clothing' in the customizer, then we'll send shipping instructions after you submit your design. We recommend cotton or 80/20 cotton-poly blends for best results.",
    },
    {
      question: 'How long does it take?',
      answer:
        'Typical production time is 7-10 business days after we confirm your order and receive payment (or receive your garment if you are mailing your own). Shipping time depends on your location.',
    },
    {
      question: 'Do you print copyrighted logos or anime characters?',
      answer:
        "No, you must own the rights to any artwork you submit. We cannot print copyrighted anime logos, designer brand logos, or any other protected intellectual property. Original artwork and designs you've created or have permission to use are perfect!",
    },
    {
      question: 'Can you print sleeves?',
      answer:
        'Yes! Left or right sleeve printing is available. Simply select your preferred sleeve location in the placement dropdown when customizing your design.',
    },
    {
      question: 'Can I get a sample first?',
      answer:
        "For single custom orders, we provide a digital proof only — the same preview you see in the customizer tool. This shows you exactly how your design will look on the garment. For bulk orders, contact us to discuss sample options.",
    },
    {
      question: 'What file formats do you accept?',
      answer:
        'We accept PNG, JPG, and SVG files. For best quality, we recommend high-resolution images (300 DPI or higher) or vector files (SVG) when possible.',
    },
    {
      question: 'What if I need to make changes after submitting?',
      answer:
        "Contact us as soon as possible via email. If we haven't started production yet, we can usually accommodate changes. Once production has begun, changes may not be possible.",
    },
    {
      question: 'Do you offer bulk discounts?',
      answer:
        'Yes! We offer special pricing for team orders, club merchandise, and other bulk orders. Contact us with your requirements for a custom quote.',
    },
    {
      question: 'What payment methods do you accept?',
      answer:
        "After you submit your design, we'll send you an email confirmation with final pricing and payment instructions. We accept varities of payment methods.",
    },
    {
      question: 'What if my garment gets damaged during printing?',
      answer:
        "If you're mailing your own garment, we take every precaution to handle it carefully. However, we recommend using garments in good condition. For our supplied garments, we guarantee quality or will remake your order.",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Frequently Asked Questions
          </h1>
          <p className="text-xl text-gray-600">
            Everything you need to know about custom printing
          </p>
        </div>

        <div className="space-y-3 mb-12">
          {faqs.map((faq, index) => (
            <FAQItem
              key={index}
              question={faq.question}
              answer={faq.answer}
              isOpen={openIndex === index}
              onClick={() => setOpenIndex(openIndex === index ? null : index)}
            />
          ))}
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <MessageCircle className="w-8 h-8 text-gray-900" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Still have questions?</h2>
          <p className="text-gray-600 mb-6">
            We're here to help! Reach out and we'll get back to you as soon as possible.
          </p>
          <Link
            to="/contact"
            className="inline-block bg-gray-900 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-800 transition-colors"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
