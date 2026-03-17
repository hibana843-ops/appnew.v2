import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage, useTranslation } from '../contexts/LanguageContext';
import { useCurrency, CURRENCIES } from '../contexts/CurrencyContext';
import { ShoppingCart, User, Menu, X, Search, Phone, ChevronDown, Globe, Coins, LayoutGrid, DoorOpen, Settings, Info, MessageCircle } from 'lucide-react';

// Static texts for translation
const HEADER_TEXTS = [
  'Windows', 'Doors', 'Configurator', 'About', 'Contact',
  'Call Us', 'Search', 'Account', 'Cart', 'Login', 'Admin',
  'Select Language', 'Sign Out', 'Select Currency'
];

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [showLangDropdown, setShowLangDropdown] = useState(false);
  const [showCurrencyDropdown, setShowCurrencyDropdown] = useState(false);
  const langDropdownRef = useRef(null);
  const currencyDropdownRef = useRef(null);
  const location = useLocation();
  
  const { itemCount } = useCart();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { language, setLanguage, languageInfo, languages, getLocalizedPath } = useLanguage();
  const { currency, setCurrency, currencyInfo, currencies } = useCurrency();
  const { t, loading } = useTranslation(HEADER_TEXTS);
  
  // Close menu on route change
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);
  
  // Handle scroll
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (langDropdownRef.current && !langDropdownRef.current.contains(e.target)) {
        setShowLangDropdown(false);
      }
      if (currencyDropdownRef.current && !currencyDropdownRef.current.contains(e.target)) {
        setShowCurrencyDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  const navLinks = [
    { href: '/windows', label: t['Windows'] || 'Windows', icon: LayoutGrid },
    { href: '/doors', label: t['Doors'] || 'Doors', icon: DoorOpen },
    { href: '/configurator', label: t['Configurator'] || 'Configurator', icon: Settings },
    { href: '/about', label: t['About'] || 'About', icon: Info },
    { href: '/contact', label: t['Contact'] || 'Contact', icon: MessageCircle },
  ];

  return (
    <header 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? 'bg-[#1C1C1E] shadow-lg' : 'bg-transparent'
      }`}
    >
      {/* Top bar */}
      <div className="hidden lg:block border-b border-white/10">
        <div className="container mx-auto px-4 py-2 flex items-center justify-between text-sm">
          <a href="tel:+441226234567" className="flex items-center gap-2 text-white/70 hover:text-white transition-colors">
            <Phone className="w-4 h-4" />
            <span>01226 234 567</span>
          </a>
          <div className="flex items-center gap-4">
            {/* Language Selector */}
            <div className="relative" ref={langDropdownRef}>
              <button
                onClick={() => setShowLangDropdown(!showLangDropdown)}
                className="flex items-center gap-2 text-white/70 hover:text-white transition-colors px-3 py-1 rounded-sm hover:bg-white/10"
                data-testid="language-selector-btn"
              >
                <Globe className="w-4 h-4" />
                <span>{languageInfo.flag} {languageInfo.native}</span>
                <ChevronDown className={`w-3 h-3 transition-transform ${showLangDropdown ? 'rotate-180' : ''}`} />
              </button>
              
              {showLangDropdown && (
                <div 
                  className="absolute right-0 top-full mt-2 bg-[#1C1C1E] border border-white/10 rounded-sm shadow-xl min-w-[180px] py-1"
                  data-testid="language-dropdown"
                >
                  <div className="px-3 py-2 text-xs text-white/50 uppercase tracking-wider border-b border-white/10">
                    {t['Select Language'] || 'Select Language'}
                  </div>
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        setLanguage(lang.code);
                        setShowLangDropdown(false);
                      }}
                      className={`w-full px-3 py-2 text-left flex items-center gap-3 hover:bg-white/10 transition-colors ${
                        language === lang.code ? 'text-red-500' : 'text-white/80'
                      }`}
                      data-testid={`lang-option-${lang.code}`}
                    >
                      <span className="text-lg">{lang.flag}</span>
                      <span>{lang.native}</span>
                      {language === lang.code && (
                        <span className="ml-auto text-red-500">✓</span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
            
            {/* Currency Selector */}
            <div className="relative" ref={currencyDropdownRef}>
              <button
                onClick={() => setShowCurrencyDropdown(!showCurrencyDropdown)}
                className="flex items-center gap-2 text-white/70 hover:text-white transition-colors px-3 py-1 rounded-sm hover:bg-white/10"
                data-testid="currency-selector-btn"
              >
                <Coins className="w-4 h-4" />
                <span>{currencyInfo.symbol} {currencyInfo.code}</span>
                <ChevronDown className={`w-3 h-3 transition-transform ${showCurrencyDropdown ? 'rotate-180' : ''}`} />
              </button>
              
              {showCurrencyDropdown && (
                <div 
                  className="absolute right-0 top-full mt-2 bg-[#1C1C1E] border border-white/10 rounded-sm shadow-xl min-w-[200px] py-1"
                  data-testid="currency-dropdown"
                >
                  <div className="px-3 py-2 text-xs text-white/50 uppercase tracking-wider border-b border-white/10">
                    {t['Select Currency'] || 'Select Currency'}
                  </div>
                  {currencies.map((curr) => (
                    <button
                      key={curr.code}
                      onClick={() => {
                        setCurrency(curr.code);
                        setShowCurrencyDropdown(false);
                      }}
                      className={`w-full px-3 py-2 text-left flex items-center gap-3 hover:bg-white/10 transition-colors ${
                        currency === curr.code ? 'text-red-500' : 'text-white/80'
                      }`}
                      data-testid={`currency-option-${curr.code}`}
                    >
                      <span className="text-lg font-semibold w-6">{curr.symbol}</span>
                      <span>{curr.name}</span>
                      {currency === curr.code && (
                        <span className="ml-auto text-red-500">✓</span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
            
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <Link to={isAdmin ? '/admin' : '/account'} className="text-white/70 hover:text-white transition-colors">
                  {user?.name}
                </Link>
                <button 
                  onClick={logout}
                  className="text-white/70 hover:text-white transition-colors"
                  data-testid="logout-btn"
                >
                  {t['Sign Out'] || 'Sign Out'}
                </button>
              </div>
            ) : (
              <Link to="/login" className="text-white/70 hover:text-white transition-colors" data-testid="login-link">
                {t['Login'] || 'Login'}
              </Link>
            )}
          </div>
        </div>
      </div>
      
      {/* Main nav */}
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20 lg:h-24">
          {/* Logo - larger with transparent background effect */}
          <Link to="/" className="flex items-center" data-testid="logo-link">
            <div className="bg-white rounded-lg p-1.5">
              <img 
                src="/images/logo.png" 
                alt="Barnsley Window" 
                className="h-12 lg:h-14 w-auto object-contain"
              />
            </div>
          </Link>
          
          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={`flex items-center gap-2 text-sm font-medium transition-colors ${
                  location.pathname === link.href 
                    ? 'text-red-600' 
                    : 'text-white/80 hover:text-white'
                }`}
                data-testid={`nav-${link.href.replace('/', '')}`}
              >
                <link.icon className="w-4 h-4" />
                {link.label}
              </Link>
            ))}
          </nav>
          
          {/* Right side */}
          <div className="flex items-center gap-4">
            {/* Mobile Language Selector */}
            <div className="lg:hidden relative" ref={langDropdownRef}>
              <button
                onClick={() => setShowLangDropdown(!showLangDropdown)}
                className="text-white/80 hover:text-white p-2"
                data-testid="mobile-language-btn"
              >
                <span className="text-lg">{languageInfo.flag}</span>
              </button>
              
              {showLangDropdown && (
                <div className="absolute right-0 top-full mt-2 bg-[#1C1C1E] border border-white/10 rounded-sm shadow-xl min-w-[160px] py-1">
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        setLanguage(lang.code);
                        setShowLangDropdown(false);
                      }}
                      className={`w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-white/10 ${
                        language === lang.code ? 'text-red-500' : 'text-white/80'
                      }`}
                    >
                      <span>{lang.flag}</span>
                      <span className="text-sm">{lang.native}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <Link 
              to="/cart" 
              className="relative text-white/80 hover:text-white transition-colors"
              data-testid="cart-link"
            >
              <ShoppingCart className="w-5 h-5" />
              {itemCount > 0 && (
                <span className="absolute -top-2 -right-2 w-5 h-5 bg-red-600 text-white text-xs flex items-center justify-center rounded-full">
                  {itemCount}
                </span>
              )}
            </Link>
            
            <Link 
              to={isAuthenticated ? (isAdmin ? '/admin' : '/account') : '/login'} 
              className="hidden sm:block text-white/80 hover:text-white transition-colors"
              data-testid="account-link"
            >
              <User className="w-5 h-5" />
            </Link>
            
            {/* Mobile menu button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="lg:hidden text-white p-2"
              data-testid="mobile-menu-btn"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>
      
      {/* Mobile menu */}
      {isOpen && (
        <div className="lg:hidden bg-[#1C1C1E] border-t border-white/10">
          <div className="container mx-auto px-4 py-4">
            <nav className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className={`py-3 px-4 rounded-sm text-sm font-medium transition-colors flex items-center gap-3 ${
                    location.pathname === link.href 
                      ? 'bg-red-600 text-white' 
                      : 'text-white/80 hover:bg-white/10'
                  }`}
                >
                  <link.icon className="w-5 h-5" />
                  {link.label}
                </Link>
              ))}
              <hr className="border-white/10 my-2" />
              {isAuthenticated ? (
                <>
                  <Link to={isAdmin ? '/admin' : '/account'} className="py-3 px-4 text-white/80 hover:bg-white/10 rounded-sm">
                    {user?.name}
                  </Link>
                  <button onClick={logout} className="py-3 px-4 text-left text-white/80 hover:bg-white/10 rounded-sm">
                    {t['Sign Out'] || 'Sign Out'}
                  </button>
                </>
              ) : (
                <Link to="/login" className="py-3 px-4 text-white/80 hover:bg-white/10 rounded-sm">
                  {t['Login'] || 'Login'}
                </Link>
              )}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
