import { Link } from 'react-router-dom';
import { Scissors } from 'lucide-react';

export default function Header() {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center gap-2 text-xl font-bold text-gray-900 hover:text-gray-700 transition-colors">
            <Scissors className="w-6 h-6" />
            <span>CTE Custom Lab</span>
          </Link>

          <nav className="flex gap-8">
            <Link to="/customize" className="text-gray-700 hover:text-gray-900 font-medium transition-colors">
              Customize
            </Link>
            <Link to="/pricing" className="text-gray-700 hover:text-gray-900 font-medium transition-colors">
              Pricing
            </Link>
            <Link to="/faq" className="text-gray-700 hover:text-gray-900 font-medium transition-colors">
              FAQ
            </Link>
            <Link to="/contact" className="text-gray-700 hover:text-gray-900 font-medium transition-colors">
              Contact
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
