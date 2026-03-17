import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import { useTranslation } from '../contexts/LanguageContext';

const NOTFOUND_TEXTS = ['Page Not Found', 'The page you\'re looking for doesn\'t exist or has been moved.', 'Back to Home'];

export default function NotFound() {
  const { t } = useTranslation(NOTFOUND_TEXTS);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center px-4">
        <h1 className="text-8xl font-serif text-red-600 mb-4">404</h1>
        <h2 className="text-2xl font-serif text-[#1C1C1E] mb-2" data-testid="notfound-title">{t['Page Not Found'] || 'Page Not Found'}</h2>
        <p className="text-gray-500 mb-8">{t['The page you\'re looking for doesn\'t exist or has been moved.'] || 'The page you\'re looking for doesn\'t exist or has been moved.'}</p>
        <Link to="/" className="inline-flex items-center gap-2 bg-red-600 text-white px-6 py-3 font-semibold text-sm uppercase tracking-wider hover:bg-red-700 transition-colors rounded-sm">
          <Home className="w-4 h-4" /> {t['Back to Home'] || 'Back to Home'}
        </Link>
      </div>
    </div>
  );
}
