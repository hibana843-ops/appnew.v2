import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, Facebook, Instagram, Twitter } from 'lucide-react';
import { useTranslation } from '../contexts/LanguageContext';

const FOOTER_TEXTS = [
  'Ready to Transform Your Home?',
  'Get a free quote today — no obligation, expert advice.',
  'Get a Quote',
  'Call Us',
  'Products',
  'Windows',
  'Doors',
  'Casement Windows',
  'Bi-Fold Doors',
  'Composite Doors',
  'Product Configurator',
  'Company',
  'About Us',
  'Contact',
  'Our Guarantee',
  'Installation Service',
  'Privacy Policy',
  'Terms & Conditions',
  'Contact Us',
  'Visit Our Showroom',
  'All rights reserved.'
];

export default function Footer() {
  const { t } = useTranslation(FOOTER_TEXTS);

  return (
    <footer className="bg-[#1C1C1E] text-white/70">
      {/* CTA Band */}
      <div className="bg-red-600">
        <div className="container mx-auto px-4 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-white text-2xl font-serif">{t['Ready to Transform Your Home?'] || 'Ready to Transform Your Home?'}</h3>
            <p className="text-white/80 mt-1">{t['Get a free quote today — no obligation, expert advice.'] || 'Get a free quote today — no obligation, expert advice.'}</p>
          </div>
          <div className="flex gap-3">
            <Link 
              to="/configurator" 
              className="bg-white text-[#1C1C1E] px-6 py-3 font-semibold text-sm uppercase tracking-wider hover:bg-white/90 transition-colors rounded-sm"
              data-testid="footer-quote-btn"
            >
              {t['Get a Quote'] || 'Get a Quote'}
            </Link>
            <a 
              href="tel:+441226234567" 
              className="border border-white text-white px-6 py-3 font-semibold text-sm uppercase tracking-wider hover:bg-white/10 transition-colors rounded-sm"
            >
              {t['Call Us'] || 'Call Us'}
            </a>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Company */}
          <div>
            <div className="mb-6">
              <img 
                src="/images/logo.png" 
                alt="Barnsley Window" 
                className="h-14 lg:h-16 w-auto object-contain brightness-0 invert"
              />
            </div>
            <p className="text-sm leading-relaxed mb-6">
              Premium windows and doors for homes across South Yorkshire. Over 20 years of experience in quality craftsmanship and professional installation.
            </p>
            <div className="flex gap-3">
              <a href="#" className="w-9 h-9 bg-white/10 flex items-center justify-center rounded-sm hover:bg-red-600 transition-colors">
                <Facebook className="w-4 h-4 text-white" />
              </a>
              <a href="#" className="w-9 h-9 bg-white/10 flex items-center justify-center rounded-sm hover:bg-red-600 transition-colors">
                <Instagram className="w-4 h-4 text-white" />
              </a>
              <a href="#" className="w-9 h-9 bg-white/10 flex items-center justify-center rounded-sm hover:bg-red-600 transition-colors">
                <Twitter className="w-4 h-4 text-white" />
              </a>
            </div>
          </div>

          {/* Products */}
          <div>
            <h4 className="text-white font-serif text-lg mb-6">{t['Products'] || 'Products'}</h4>
            <ul className="space-y-3 text-sm">
              <li><Link to="/windows" className="hover:text-white transition-colors">{t['Windows'] || 'Windows'}</Link></li>
              <li><Link to="/doors" className="hover:text-white transition-colors">{t['Doors'] || 'Doors'}</Link></li>
              <li><Link to="/windows?type=Casement" className="hover:text-white transition-colors">{t['Casement Windows'] || 'Casement Windows'}</Link></li>
              <li><Link to="/doors?type=Bi-Fold" className="hover:text-white transition-colors">{t['Bi-Fold Doors'] || 'Bi-Fold Doors'}</Link></li>
              <li><Link to="/doors?type=Composite" className="hover:text-white transition-colors">{t['Composite Doors'] || 'Composite Doors'}</Link></li>
              <li><Link to="/configurator" className="hover:text-white transition-colors">{t['Product Configurator'] || 'Product Configurator'}</Link></li>
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h4 className="text-white font-serif text-lg mb-6">{t['Company'] || 'Company'}</h4>
            <ul className="space-y-3 text-sm">
              <li><Link to="/about" className="hover:text-white transition-colors">{t['About Us'] || 'About Us'}</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">{t['Contact'] || 'Contact'}</Link></li>
              <li><Link to="/about#guarantee" className="hover:text-white transition-colors">{t['Our Guarantee'] || 'Our Guarantee'}</Link></li>
              <li><Link to="/about#installation" className="hover:text-white transition-colors">{t['Installation Service'] || 'Installation Service'}</Link></li>
              <li><a href="#" className="hover:text-white transition-colors">{t['Privacy Policy'] || 'Privacy Policy'}</a></li>
              <li><a href="#" className="hover:text-white transition-colors">{t['Terms & Conditions'] || 'Terms & Conditions'}</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-serif text-lg mb-6">{t['Contact Us'] || 'Contact Us'}</h4>
            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 mt-0.5 text-red-600 shrink-0" />
                <span>Unit 5, Wombwell Lane<br />Barnsley, S70 3NS<br />South Yorkshire</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-red-600 shrink-0" />
                <a href="tel:+441226234567" className="hover:text-white transition-colors">01226 234 567</a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-red-600 shrink-0" />
                <a href="mailto:info@barnsleywindow.co.uk" className="hover:text-white transition-colors">info@barnsleywindow.co.uk</a>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="w-4 h-4 mt-0.5 text-red-600 shrink-0" />
                <span>Mon-Fri: 8:00-18:00<br />Sat: 9:00-16:00<br />Sun: Closed</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="container mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <p>&copy; 2026 Barnsley Window Ltd. {t['All rights reserved.'] || 'All rights reserved.'}</p>
          <p>Registered in England & Wales. Company No. 12345678</p>
        </div>
      </div>
    </footer>
  );
}
