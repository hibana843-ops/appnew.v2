import { Link } from 'react-router-dom';
import { Shield, Award, Truck, Wrench, Star, ArrowRight } from 'lucide-react';
import { PRODUCTS, REVIEWS } from '../lib/store';
import { useCart } from '../contexts/CartContext';
import { useLanguage, useTranslation } from '../contexts/LanguageContext';
import { useCurrency } from '../contexts/CurrencyContext';
import { getStaticTranslation } from '../lib/translations';
import { toast } from 'sonner';

const HERO_IMG = 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1600&h=900&fit=crop';
const WINDOWS_IMG = 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800&h=600&fit=crop';
const DOORS_IMG = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&h=600&fit=crop';

const HOME_TEXTS = [
  'Premium Windows & Doors',
  'Crafted for',
  'Your Home',
  'Transform your living space with premium windows and doors. Expert craftsmanship, professional installation, and a 10-year guarantee.',
  'Explore Windows',
  'Get a Quote',
  'Our Products',
  'Windows',
  'Premium windows for every style of home. Energy efficient, secure, and beautifully crafted.',
  'View All Windows',
  'Doors',
  'Front doors, bi-folds, patio doors, and more. Maximum security meets stunning design.',
  'View All Doors',
  'Why Choose Us',
  'Trusted by over 15,000 homeowners across South Yorkshire',
  '10-Year Guarantee',
  'All products covered with our comprehensive 10-year guarantee.',
  'Award Winning',
  'Multiple industry awards for quality and customer service.',
  'Free Delivery',
  'Free delivery on orders over £1,000 across South Yorkshire.',
  'Expert Installation',
  'Professional installation by our qualified fitting team.',
  'Popular Products',
  'Add to Cart',
  'What Our Customers Say',
  'Read All Reviews',
  'Get Your Free Quote',
  'Ready to transform your home? Get a personalized quote in minutes.',
  'Start Configurator'
];

export default function Home() {
  const { addItem } = useCart();
  const { t } = useTranslation(HOME_TEXTS);
  const { language } = useLanguage();
  const { formatPrice } = useCurrency();
  
  // Helper function to translate product fields
  const translateProduct = (text) => {
    if (language === 'en') return text;
    return getStaticTranslation(text, language) || text;
  };
  
  const popularProducts = PRODUCTS.filter(p => p.badge || p.rating >= 4.7).slice(0, 4);

  const benefits = [
    { icon: Shield, title: t['10-Year Guarantee'] || '10-Year Guarantee', desc: t['All products covered with our comprehensive 10-year guarantee.'] || 'All products covered with our comprehensive 10-year guarantee.' },
    { icon: Award, title: t['Award Winning'] || 'Award Winning', desc: t['Multiple industry awards for quality and customer service.'] || 'Multiple industry awards for quality and customer service.' },
    { icon: Truck, title: t['Free Delivery'] || 'Free Delivery', desc: t['Free delivery on orders over £1,000 across South Yorkshire.'] || 'Free delivery on orders over £1,000 across South Yorkshire.' },
    { icon: Wrench, title: t['Expert Installation'] || 'Expert Installation', desc: t['Professional installation by our qualified fitting team.'] || 'Professional installation by our qualified fitting team.' },
  ];

  return (
    <div className="min-h-screen">
      {/* HERO */}
      <section className="relative h-screen min-h-[600px] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img src={HERO_IMG} alt="Modern home entrance" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1C1C1E]/90 via-[#1C1C1E]/60 to-transparent" />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-2xl">
            <p className="text-red-600 font-semibold text-sm uppercase tracking-[0.2em] mb-4" data-testid="hero-subtitle">
              {t['Premium Windows & Doors'] || 'Premium Windows & Doors'}
            </p>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl text-white leading-tight mb-6" data-testid="hero-title">
              {t['Crafted for'] || 'Crafted for'}
              <br />
              <span className="text-red-600">{t['Your Home'] || 'Your Home'}</span>
            </h1>
            <p className="text-white/70 text-lg sm:text-xl max-w-lg mb-8">
              {t['Transform your living space with premium windows and doors. Expert craftsmanship, professional installation, and a 10-year guarantee.'] || 'Transform your living space with premium windows and doors. Expert craftsmanship, professional installation, and a 10-year guarantee.'}
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/windows"
                className="bg-red-600 text-white px-8 py-4 font-semibold text-sm uppercase tracking-wider hover:bg-red-700 transition-colors rounded-sm flex items-center gap-2"
                data-testid="hero-explore-btn"
              >
                {t['Explore Windows'] || 'Explore Windows'} <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/configurator"
                className="border border-white text-white px-8 py-4 font-semibold text-sm uppercase tracking-wider hover:bg-white/10 transition-colors rounded-sm"
                data-testid="hero-quote-btn"
              >
                {t['Get a Quote'] || 'Get a Quote'}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <p className="text-red-600 font-semibold text-sm uppercase tracking-[0.2em] mb-3">{t['Our Products'] || 'Our Products'}</p>
            <h2 className="text-4xl text-[#1C1C1E] font-serif">{t['Windows'] || 'Windows'} & {t['Doors'] || 'Doors'}</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Windows */}
            <div className="group relative overflow-hidden rounded-sm">
              <img src={WINDOWS_IMG} alt="Windows" className="w-full h-[400px] object-cover transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1C1C1E]/90 via-[#1C1C1E]/40 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-8">
                <h3 className="text-white text-3xl font-serif mb-3">{t['Windows'] || 'Windows'}</h3>
                <p className="text-white/70 mb-4">{t['Premium windows for every style of home. Energy efficient, secure, and beautifully crafted.'] || 'Premium windows for every style of home.'}</p>
                <Link
                  to="/windows"
                  className="inline-flex items-center gap-2 text-red-500 font-semibold text-sm uppercase tracking-wider hover:text-red-400 transition-colors"
                  data-testid="view-windows-link"
                >
                  {t['View All Windows'] || 'View All Windows'} <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Doors */}
            <div className="group relative overflow-hidden rounded-sm">
              <img src={DOORS_IMG} alt="Doors" className="w-full h-[400px] object-cover transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1C1C1E]/90 via-[#1C1C1E]/40 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-8">
                <h3 className="text-white text-3xl font-serif mb-3">{t['Doors'] || 'Doors'}</h3>
                <p className="text-white/70 mb-4">{t['Front doors, bi-folds, patio doors, and more. Maximum security meets stunning design.'] || 'Front doors, bi-folds, patio doors, and more.'}</p>
                <Link
                  to="/doors"
                  className="inline-flex items-center gap-2 text-red-500 font-semibold text-sm uppercase tracking-wider hover:text-red-400 transition-colors"
                  data-testid="view-doors-link"
                >
                  {t['View All Doors'] || 'View All Doors'} <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <p className="text-red-600 font-semibold text-sm uppercase tracking-[0.2em] mb-3">{t['Why Choose Us'] || 'Why Choose Us'}</p>
            <h2 className="text-4xl text-[#1C1C1E] font-serif">{t['Trusted by over 15,000 homeowners across South Yorkshire'] || 'Trusted by over 15,000 homeowners'}</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {benefits.map((item, i) => (
              <div key={i} className="bg-white p-8 rounded-sm shadow-sm hover:shadow-md transition-shadow">
                <item.icon className="w-10 h-10 text-red-600 mb-4" />
                <h3 className="text-[#1C1C1E] font-semibold text-lg mb-2">{item.title}</h3>
                <p className="text-gray-600 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Products */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <p className="text-red-600 font-semibold text-sm uppercase tracking-[0.2em] mb-3">{t['Popular Products'] || 'Popular Products'}</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {popularProducts.map((product) => (
              <div key={product.id} className="group bg-white border border-gray-100 rounded-sm overflow-hidden hover:shadow-lg transition-shadow">
                <Link to={`/product/${product.slug}`}>
                  <div className="relative aspect-square overflow-hidden bg-gray-50">
                    <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    {product.badge && (
                      <span className="absolute top-3 left-3 bg-red-600 text-white text-xs font-bold px-3 py-1 uppercase tracking-wider">{translateProduct(product.badge)}</span>
                    )}
                  </div>
                </Link>
                <div className="p-4">
                  <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">{translateProduct(product.subcategory)}</p>
                  <Link to={`/product/${product.slug}`}>
                    <h3 className="font-semibold text-[#1C1C1E] group-hover:text-red-600 transition-colors mb-2">{translateProduct(product.name)}</h3>
                  </Link>
                  <div className="flex items-center gap-1 mb-3">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <Star key={j} className={`w-3.5 h-3.5 ${j < Math.round(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-gray-200'}`} />
                    ))}
                    <span className="text-xs text-gray-500 ml-1">({product.reviewCount})</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-baseline gap-2">
                      {product.salePrice ? (
                        <>
                          <span className="text-red-600 font-bold text-lg">{formatPrice(product.salePrice)}</span>
                          <span className="text-gray-400 line-through text-sm">{formatPrice(product.price)}</span>
                        </>
                      ) : (
                        <span className="text-[#1C1C1E] font-bold text-lg">{formatPrice(product.price)}</span>
                      )}
                    </div>
                    <button
                      onClick={() => {
                        addItem(product, { selectedColor: product.colors[0], selectedSize: product.sizes[0], selectedMaterial: product.materials[0] });
                        toast.success(`${product.name} added to cart`);
                      }}
                      className="w-9 h-9 bg-[#1C1C1E] text-white flex items-center justify-center rounded-sm hover:bg-red-600 transition-colors"
                      data-testid={`add-to-cart-${product.id}`}
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="py-20 bg-[#1C1C1E]">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <p className="text-red-600 font-semibold text-sm uppercase tracking-[0.2em] mb-3">{t['What Our Customers Say'] || 'What Our Customers Say'}</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {REVIEWS.slice(0, 3).map((review) => (
              <div key={review.id} className="bg-white/5 p-8 rounded-sm">
                <div className="flex items-center gap-1 mb-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`w-4 h-4 ${i < review.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-600'}`} />
                  ))}
                </div>
                <p className="text-white/80 mb-4">"{review.comment}"</p>
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 bg-red-600/20 rounded-full flex items-center justify-center">
                    <span className="text-red-500 font-bold">{review.userName.charAt(0)}</span>
                  </div>
                  <div>
                    <p className="text-white font-semibold text-sm">{review.userName}</p>
                    {review.verified && <p className="text-white/50 text-xs">Verified Purchase</p>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-red-600">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl text-white font-serif mb-4">{t['Get Your Free Quote'] || 'Get Your Free Quote'}</h2>
          <p className="text-white/80 mb-8 max-w-xl mx-auto">{t['Ready to transform your home? Get a personalized quote in minutes.'] || 'Ready to transform your home? Get a personalized quote in minutes.'}</p>
          <Link
            to="/configurator"
            className="inline-block bg-white text-[#1C1C1E] px-10 py-4 font-semibold text-sm uppercase tracking-wider hover:bg-white/90 transition-colors rounded-sm"
            data-testid="cta-configurator-btn"
          >
            {t['Start Configurator'] || 'Start Configurator'}
          </Link>
        </div>
      </section>
    </div>
  );
}
