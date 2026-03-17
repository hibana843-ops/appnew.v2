import { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Star, SlidersHorizontal, X, Grid3X3, List, ShoppingCart, Loader2 } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useLanguage, useTranslation } from '../contexts/LanguageContext';
import { useCurrency } from '../contexts/CurrencyContext';
import { useLocalizedProducts, getLocalizedProduct } from '../hooks/useLocalizedProducts';
import { PRODUCTS as STATIC_PRODUCTS } from '../lib/store';
import { getStaticTranslation } from '../lib/translations';
import { toast } from 'sonner';

const HERO_IMGS = {
  windows: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=1600&h=600&fit=crop',
  doors: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1600&h=600&fit=crop',
};

const CATALOG_TEXTS = [
  'Our Collection',
  'Windows',
  'Doors',
  'Premium windows for every style of home. Energy efficient, secure, and beautifully crafted.',
  'Front doors, bi-folds, patio doors, and more. Maximum security meets stunning design.',
  'Filters',
  'Clear all',
  'products',
  'Type',
  'Material',
  'Colour',
  'Price Range',
  'Most Popular',
  'Price: Low to High',
  'Price: High to Low',
  'Highest Rated',
  'No products match your filters.',
  'Clear Filters',
  'Add to Cart'
];

export default function Catalog({ category }) {
  const [searchParams] = useSearchParams();
  const typeFilter = searchParams.get('type') || '';

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState('');
  const [selectedType, setSelectedType] = useState(typeFilter);
  const [selectedColor, setSelectedColor] = useState('');
  const [priceRange, setPriceRange] = useState([0, 5000]);
  const [sortBy, setSortBy] = useState('popular');
  const [viewMode, setViewMode] = useState('grid');
  const { addItem } = useCart();
  const { t } = useTranslation(CATALOG_TEXTS);
  const { language } = useLanguage();
  const { formatPrice } = useCurrency();
  
  // Helper function to translate filter values
  const translateFilter = (text) => {
    if (language === 'en') return text;
    return getStaticTranslation(text, language) || text;
  };
  
  // Fetch products from API with translations
  const { products: apiProducts, loading } = useLocalizedProducts(category);
  
  // Fallback to static products if API fails, but apply language localization
  const categoryProducts = useMemo(() => {
    if (apiProducts && apiProducts.length > 0) {
      return apiProducts;
    }
    // Use static products as fallback but apply localization
    return STATIC_PRODUCTS
      .filter(p => p.category === category)
      .map(p => getLocalizedProduct(p, language));
  }, [apiProducts, category, language]);
  const allTypes = Array.from(new Set(categoryProducts.map(p => p.type)));
  const allMaterials = Array.from(new Set(categoryProducts.flatMap(p => p.materials)));
  const allColors = Array.from(new Set(categoryProducts.flatMap(p => p.colors)));

  const filtered = useMemo(() => {
    let result = categoryProducts;
    if (selectedType) result = result.filter(p => p.type === selectedType);
    if (selectedMaterial) result = result.filter(p => p.materials.includes(selectedMaterial));
    if (selectedColor) result = result.filter(p => p.colors.includes(selectedColor));
    result = result.filter(p => {
      const price = p.salePrice || p.price;
      return price >= priceRange[0] && price <= priceRange[1];
    });
    switch (sortBy) {
      case 'price-asc': return [...result].sort((a, b) => (a.salePrice || a.price) - (b.salePrice || b.price));
      case 'price-desc': return [...result].sort((a, b) => (b.salePrice || b.price) - (a.salePrice || a.price));
      case 'rating': return [...result].sort((a, b) => b.rating - a.rating);
      default: return [...result].sort((a, b) => b.reviewCount - a.reviewCount);
    }
  }, [categoryProducts, selectedType, selectedMaterial, selectedColor, priceRange, sortBy]);

  const clearFilters = () => {
    setSelectedType('');
    setSelectedMaterial('');
    setSelectedColor('');
    setPriceRange([0, 5000]);
  };

  const hasFilters = selectedType || selectedMaterial || selectedColor || priceRange[0] > 0 || priceRange[1] < 5000;
  const title = category === 'windows' ? (t['Windows'] || 'Windows') : (t['Doors'] || 'Doors');
  const description = category === 'windows' 
    ? (t['Premium windows for every style of home. Energy efficient, secure, and beautifully crafted.'] || 'Premium windows for every style of home.')
    : (t['Front doors, bi-folds, patio doors, and more. Maximum security meets stunning design.'] || 'Front doors, bi-folds, patio doors, and more.');

  return (
    <div className="min-h-screen">
      {/* Hero Banner */}
      <section className="relative h-[300px] lg:h-[400px] flex items-center">
        <div className="absolute inset-0">
          <img src={HERO_IMGS[category]} alt={title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1C1C1E]/90 via-[#1C1C1E]/60 to-transparent" />
        </div>
        <div className="container mx-auto px-4 relative z-10 pt-20">
          <p className="text-red-600 font-semibold text-sm uppercase tracking-[0.2em] mb-3">{t['Our Collection'] || 'Our Collection'}</p>
          <h1 className="text-4xl lg:text-6xl text-white font-serif" data-testid="catalog-title">{title}</h1>
          <p className="text-white/60 mt-3 max-w-lg">{description}</p>
        </div>
      </section>

      <div className="container mx-auto px-4 py-10">
        {/* Toolbar */}
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setFiltersOpen(!filtersOpen)}
              className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-sm text-sm font-medium hover:border-red-600 hover:text-red-600 transition-colors"
              data-testid="filters-btn"
            >
              <SlidersHorizontal className="w-4 h-4" /> {t['Filters'] || 'Filters'}
              {hasFilters && <span className="w-2 h-2 bg-red-600 rounded-full" />}
            </button>
            {hasFilters && (
              <button onClick={clearFilters} className="text-sm text-gray-500 hover:text-red-600 transition-colors flex items-center gap-1">
                <X className="w-3.5 h-3.5" /> {t['Clear all'] || 'Clear all'}
              </button>
            )}
            <span className="text-sm text-gray-500">{filtered.length} {t['products'] || 'products'}</span>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              className="px-3 py-2 border border-gray-200 rounded-sm text-sm bg-white"
              data-testid="sort-select"
            >
              <option value="popular">{t['Most Popular'] || 'Most Popular'}</option>
              <option value="price-asc">{t['Price: Low to High'] || 'Price: Low to High'}</option>
              <option value="price-desc">{t['Price: High to Low'] || 'Price: High to Low'}</option>
              <option value="rating">{t['Highest Rated'] || 'Highest Rated'}</option>
            </select>
            <div className="hidden sm:flex border border-gray-200 rounded-sm overflow-hidden">
              <button onClick={() => setViewMode('grid')} className={`p-2 ${viewMode === 'grid' ? 'bg-[#1C1C1E] text-white' : 'text-gray-400 hover:text-gray-600'}`}>
                <Grid3X3 className="w-4 h-4" />
              </button>
              <button onClick={() => setViewMode('list')} className={`p-2 ${viewMode === 'list' ? 'bg-[#1C1C1E] text-white' : 'text-gray-400 hover:text-gray-600'}`}>
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex gap-8">
          {/* Sidebar Filters */}
          <aside className={`${filtersOpen ? 'block' : 'hidden'} lg:block w-full lg:w-64 shrink-0`}>
            <div className="sticky top-28 space-y-6">
              {/* Type */}
              <div>
                <h4 className="font-semibold text-sm uppercase tracking-wider mb-3">{t['Type'] || 'Type'}</h4>
                <div className="space-y-2">
                  {allTypes.map(type => (
                    <label key={type} className="flex items-center gap-2 text-sm cursor-pointer group">
                      <input
                        type="radio"
                        name="type"
                        checked={selectedType === type}
                        onChange={() => setSelectedType(selectedType === type ? '' : type)}
                        className="accent-red-600"
                      />
                      <span className="group-hover:text-red-600 transition-colors">{translateFilter(type)}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Material */}
              <div>
                <h4 className="font-semibold text-sm uppercase tracking-wider mb-3">{t['Material'] || 'Material'}</h4>
                <div className="space-y-2">
                  {allMaterials.map(mat => (
                    <label key={mat} className="flex items-center gap-2 text-sm cursor-pointer group">
                      <input
                        type="radio"
                        name="material"
                        checked={selectedMaterial === mat}
                        onChange={() => setSelectedMaterial(selectedMaterial === mat ? '' : mat)}
                        className="accent-red-600"
                      />
                      <span className="group-hover:text-red-600 transition-colors">{translateFilter(mat)}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Color */}
              <div>
                <h4 className="font-semibold text-sm uppercase tracking-wider mb-3">{t['Colour'] || 'Colour'}</h4>
                <div className="flex flex-wrap gap-2">
                  {allColors.map(color => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(selectedColor === color ? '' : color)}
                      className={`px-3 py-1.5 text-xs border rounded-sm transition-colors ${
                        selectedColor === color ? 'bg-[#1C1C1E] text-white border-[#1C1C1E]' : 'border-gray-200 hover:border-red-600'
                      }`}
                    >
                      {translateFilter(color)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price */}
              <div>
                <h4 className="font-semibold text-sm uppercase tracking-wider mb-3">{t['Price Range'] || 'Price Range'}</h4>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={priceRange[0]}
                    onChange={e => setPriceRange([+e.target.value, priceRange[1]])}
                    className="w-20 px-2 py-1.5 border border-gray-200 rounded-sm text-sm"
                    placeholder="Min"
                  />
                  <span className="text-gray-400">—</span>
                  <input
                    type="number"
                    value={priceRange[1]}
                    onChange={e => setPriceRange([priceRange[0], +e.target.value])}
                    className="w-20 px-2 py-1.5 border border-gray-200 rounded-sm text-sm"
                    placeholder="Max"
                  />
                </div>
              </div>
            </div>
          </aside>

          {/* Product Grid */}
          <div className="flex-1">
            {filtered.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-gray-500 text-lg">{t['No products match your filters.'] || 'No products match your filters.'}</p>
                <button onClick={clearFilters} className="mt-4 text-red-600 font-semibold text-sm">{t['Clear Filters'] || 'Clear Filters'}</button>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filtered.map((product) => (
                  <div
                    key={product.id}
                    className="group bg-white border border-gray-100 rounded-sm overflow-hidden hover:shadow-lg transition-shadow"
                    data-testid={`product-card-${product.id}`}
                  >
                    <Link to={`/product/${product.slug}`}>
                      <div className="relative aspect-square overflow-hidden bg-gray-50">
                        <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                        {product.badge && (
                          <span className="absolute top-3 left-3 bg-red-600 text-white text-xs font-bold px-3 py-1 uppercase tracking-wider">{translateFilter(product.badge)}</span>
                        )}
                        {product.salePrice && (
                          <span className="absolute top-3 right-3 bg-[#1C1C1E] text-white text-xs font-bold px-3 py-1">
                            -{Math.round((1 - product.salePrice / product.price) * 100)}%
                          </span>
                        )}
                      </div>
                    </Link>
                    <div className="p-4">
                      <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">{translateFilter(product.subcategory)}</p>
                      <Link to={`/product/${product.slug}`}>
                        <h3 className="font-semibold text-[#1C1C1E] group-hover:text-red-600 transition-colors mb-2">{translateFilter(product.name)}</h3>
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
                          data-testid={`add-cart-${product.id}`}
                        >
                          <ShoppingCart className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {filtered.map((product) => (
                  <div
                    key={product.id}
                    className="group flex gap-6 bg-white border border-gray-100 rounded-sm overflow-hidden hover:shadow-lg transition-shadow p-4"
                  >
                    <Link to={`/product/${product.slug}`} className="shrink-0">
                      <div className="w-40 h-40 overflow-hidden bg-gray-50 rounded-sm">
                        <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                      </div>
                    </Link>
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">{translateFilter(product.subcategory)}</p>
                        <Link to={`/product/${product.slug}`}>
                          <h3 className="font-semibold text-lg text-[#1C1C1E] group-hover:text-red-600 transition-colors">{translateFilter(product.name)}</h3>
                        </Link>
                        <p className="text-sm text-gray-500 mt-1 line-clamp-2">{product.description}</p>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center gap-4">
                          <div className="flex items-baseline gap-2">
                            {product.salePrice ? (
                              <>
                                <span className="text-red-600 font-bold text-xl">{formatPrice(product.salePrice)}</span>
                                <span className="text-gray-400 line-through">{formatPrice(product.price)}</span>
                              </>
                            ) : (
                              <span className="text-[#1C1C1E] font-bold text-xl">{formatPrice(product.price)}</span>
                            )}
                          </div>
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                            <span className="text-sm font-medium">{product.rating}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            addItem(product, { selectedColor: product.colors[0], selectedSize: product.sizes[0], selectedMaterial: product.materials[0] });
                            toast.success(`${product.name} added to cart`);
                          }}
                          className="bg-[#1C1C1E] text-white px-4 py-2 text-sm font-medium hover:bg-red-600 transition-colors rounded-sm flex items-center gap-2"
                        >
                          <ShoppingCart className="w-4 h-4" /> {t['Add to Cart'] || 'Add to Cart'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
