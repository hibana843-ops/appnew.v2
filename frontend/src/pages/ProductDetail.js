import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, ShoppingCart, Heart, ChevronLeft, ChevronRight, Check, Truck, Shield, Ruler } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useTranslation, useLanguage } from '../contexts/LanguageContext';
import { useCurrency } from '../contexts/CurrencyContext';
import { PRODUCTS, REVIEWS } from '../lib/store';
import { getLocalizedProduct } from '../hooks/useLocalizedProducts';
import { toast } from 'sonner';
import axios from 'axios';

const PRODUCT_TEXTS = [
  'Back to', 'Windows', 'Doors', 'Add to Cart', 'Add to Wishlist',
  'In Stock', 'Out of Stock', 'Only', 'left', 'reviews',
  'Description', 'Features', 'Specifications', 'Reviews',
  'Material', 'Colour', 'Size', 'Select', 'Free Delivery',
  'on orders over', '10-Year Guarantee', 'On all products',
  'Expert Installation', 'Available', 'Related Products', 'View All'
];

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function ProductDetail() {
  const { slug } = useParams();
  const { addItem } = useCart();
  const { t } = useTranslation(PRODUCT_TEXTS);
  const { language } = useLanguage();
  const { formatPrice } = useCurrency();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [selectedMaterial, setSelectedMaterial] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        // Try to fetch from API first
        const res = await axios.get(`${API}/products/${slug}`);
        if (res.data.product) {
          const localizedProduct = getLocalizedProduct(res.data.product, language);
          setProduct(localizedProduct);
          setSelectedMaterial(localizedProduct.materials?.[0] || '');
          setSelectedColor(localizedProduct.colors?.[0] || '');
          setSelectedSize(localizedProduct.sizes?.[0] || '');
        }
      } catch {
        // Fallback to static products
        const staticProduct = PRODUCTS.find(p => p.slug === slug || p.id === slug);
        if (staticProduct) {
          const localizedProduct = getLocalizedProduct(staticProduct, language);
          setProduct(localizedProduct);
          setSelectedMaterial(localizedProduct.materials?.[0] || '');
          setSelectedColor(localizedProduct.colors?.[0] || '');
          setSelectedSize(localizedProduct.sizes?.[0] || '');
        }
      }
      setLoading(false);
    };
    fetchProduct();
  }, [slug, language]);

  const productReviews = REVIEWS.filter(r => r.productId === product?.id);
  const relatedProducts = PRODUCTS.filter(p => p.category === product?.category && p.id !== product?.id).slice(0, 4);

  const handleAddToCart = () => {
    if (!product) return;
    addItem(product, {
      selectedMaterial,
      selectedColor,
      selectedSize,
      quantity
    });
    toast.success(`${product.name} added to cart`);
  };

  const nextImage = () => {
    if (product?.images) {
      setCurrentImageIndex((prev) => (prev + 1) % product.images.length);
    }
  };

  const prevImage = () => {
    if (product?.images) {
      setCurrentImageIndex((prev) => (prev - 1 + product.images.length) % product.images.length);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-32 flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen pt-32 pb-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-2xl text-[#1C1C1E] font-serif mb-4">Product Not Found</h1>
          <p className="text-gray-500 mb-6">The product you're looking for doesn't exist or has been removed.</p>
          <Link
            to="/windows"
            className="inline-block bg-red-600 text-white px-6 py-3 font-semibold text-sm uppercase tracking-wider hover:bg-red-700 transition-colors rounded-sm"
          >
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  const price = product.salePrice || product.price;
  const hasDiscount = product.salePrice && product.salePrice < product.price;
  const discountPercent = hasDiscount ? Math.round((1 - product.salePrice / product.price) * 100) : 0;

  return (
    <div className="min-h-screen pt-28 pb-20">
      <div className="container mx-auto px-4">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-gray-500 mb-8">
          <Link to="/" className="hover:text-red-600">Home</Link>
          <span>/</span>
          <Link to={`/${product.category}`} className="hover:text-red-600 capitalize">
            {t[product.category === 'windows' ? 'Windows' : 'Doors'] || product.category}
          </Link>
          <span>/</span>
          <span className="text-[#1C1C1E]">{product.name}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Images */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="relative aspect-square bg-gray-50 rounded-sm overflow-hidden">
              <img
                src={product.images[currentImageIndex]}
                alt={product.name}
                className="w-full h-full object-cover"
                data-testid="product-main-image"
              />
              {product.badge && (
                <span className="absolute top-4 left-4 bg-red-600 text-white text-xs font-bold px-4 py-2 uppercase tracking-wider">
                  {product.badge}
                </span>
              )}
              {hasDiscount && (
                <span className="absolute top-4 right-4 bg-[#1C1C1E] text-white text-xs font-bold px-4 py-2">
                  -{discountPercent}%
                </span>
              )}
              {product.images.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/80 rounded-full flex items-center justify-center hover:bg-white transition-colors"
                    data-testid="prev-image-btn"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/80 rounded-full flex items-center justify-center hover:bg-white transition-colors"
                    data-testid="next-image-btn"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnails */}
            {product.images.length > 1 && (
              <div className="flex gap-3">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentImageIndex(idx)}
                    className={`w-20 h-20 rounded-sm overflow-hidden border-2 transition-colors ${
                      currentImageIndex === idx ? 'border-red-600' : 'border-transparent hover:border-gray-300'
                    }`}
                  >
                    <img src={img} alt={`${product.name} ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            <p className="text-sm text-gray-500 uppercase tracking-wider mb-2">{product.subcategory}</p>
            <h1 className="text-3xl lg:text-4xl text-[#1C1C1E] font-serif mb-4" data-testid="product-name">
              {product.name}
            </h1>

            {/* Rating */}
            <div className="flex items-center gap-3 mb-6">
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-5 h-5 ${i < Math.round(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-gray-200'}`}
                  />
                ))}
              </div>
              <span className="text-sm text-gray-500">
                {product.rating} ({product.reviewCount} {t['reviews'] || 'reviews'})
              </span>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 mb-6">
              <span className="text-3xl font-bold text-red-600" data-testid="product-price">
                {formatPrice(price)}
              </span>
              {hasDiscount && (
                <span className="text-xl text-gray-400 line-through">
                  {formatPrice(product.price)}
                </span>
              )}
            </div>

            {/* Stock Status */}
            <div className="flex items-center gap-2 mb-6">
              {product.inStock ? (
                <>
                  <Check className="w-5 h-5 text-green-600" />
                  <span className="text-green-600 font-medium">{t['In Stock'] || 'In Stock'}</span>
                  {product.stockCount < 10 && (
                    <span className="text-sm text-gray-500">
                      ({t['Only'] || 'Only'} {product.stockCount} {t['left'] || 'left'})
                    </span>
                  )}
                </>
              ) : (
                <span className="text-red-600 font-medium">{t['Out of Stock'] || 'Out of Stock'}</span>
              )}
            </div>

            {/* Description */}
            <p className="text-gray-600 mb-8">{product.description}</p>

            {/* Options */}
            <div className="space-y-6 mb-8">
              {/* Material */}
              {product.materials?.length > 0 && (
                <div>
                  <label className="block text-sm font-semibold mb-2">{t['Material'] || 'Material'}</label>
                  <div className="flex flex-wrap gap-2">
                    {product.materials.map(mat => (
                      <button
                        key={mat}
                        onClick={() => setSelectedMaterial(mat)}
                        className={`px-4 py-2 border rounded-sm text-sm font-medium transition-colors ${
                          selectedMaterial === mat
                            ? 'border-red-600 bg-red-50 text-red-600'
                            : 'border-gray-200 hover:border-gray-400'
                        }`}
                        data-testid={`material-${mat}`}
                      >
                        {mat}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Color */}
              {product.colors?.length > 0 && (
                <div>
                  <label className="block text-sm font-semibold mb-2">{t['Colour'] || 'Colour'}</label>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map(color => (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`px-4 py-2 border rounded-sm text-sm font-medium transition-colors ${
                          selectedColor === color
                            ? 'border-red-600 bg-red-50 text-red-600'
                            : 'border-gray-200 hover:border-gray-400'
                        }`}
                        data-testid={`color-${color}`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Size */}
              {product.sizes?.length > 0 && (
                <div>
                  <label className="block text-sm font-semibold mb-2">{t['Size'] || 'Size'}</label>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map(size => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`px-4 py-2 border rounded-sm text-sm font-medium transition-colors ${
                          selectedSize === size
                            ? 'border-red-600 bg-red-50 text-red-600'
                            : 'border-gray-200 hover:border-gray-400'
                        }`}
                        data-testid={`size-${size}`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity */}
              <div>
                <label className="block text-sm font-semibold mb-2">Quantity</label>
                <div className="flex items-center border border-gray-200 rounded-sm w-fit">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 flex items-center justify-center hover:bg-gray-50"
                  >
                    -
                  </button>
                  <span className="w-12 text-center font-medium">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-10 h-10 flex items-center justify-center hover:bg-gray-50"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Add to Cart */}
            <div className="flex gap-4 mb-8">
              <button
                onClick={handleAddToCart}
                disabled={!product.inStock}
                className="flex-1 bg-red-600 text-white py-4 font-semibold text-sm uppercase tracking-wider hover:bg-red-700 transition-colors rounded-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                data-testid="add-to-cart-btn"
              >
                <ShoppingCart className="w-5 h-5" />
                {t['Add to Cart'] || 'Add to Cart'} - {formatPrice(price * quantity)}
              </button>
              <button
                className="w-14 h-14 border border-gray-200 flex items-center justify-center rounded-sm hover:border-red-600 hover:text-red-600 transition-colors"
                data-testid="add-to-wishlist-btn"
              >
                <Heart className="w-5 h-5" />
              </button>
            </div>

            {/* Benefits */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-gray-100">
              <div className="text-center">
                <Truck className="w-6 h-6 text-red-600 mx-auto mb-2" />
                <p className="text-xs font-semibold">{t['Free Delivery'] || 'Free Delivery'}</p>
                <p className="text-xs text-gray-500">{t['on orders over'] || 'on orders over'} £1,000</p>
              </div>
              <div className="text-center">
                <Shield className="w-6 h-6 text-red-600 mx-auto mb-2" />
                <p className="text-xs font-semibold">{t['10-Year Guarantee'] || '10-Year Guarantee'}</p>
                <p className="text-xs text-gray-500">{t['On all products'] || 'On all products'}</p>
              </div>
              <div className="text-center">
                <Ruler className="w-6 h-6 text-red-600 mx-auto mb-2" />
                <p className="text-xs font-semibold">{t['Expert Installation'] || 'Expert Installation'}</p>
                <p className="text-xs text-gray-500">{t['Available'] || 'Available'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-16">
          <div className="border-b border-gray-200">
            <div className="flex gap-8">
              {['description', 'features', 'specifications', 'reviews'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-4 text-sm font-semibold uppercase tracking-wider border-b-2 transition-colors ${
                    activeTab === tab
                      ? 'border-red-600 text-red-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                  data-testid={`tab-${tab}`}
                >
                  {t[tab.charAt(0).toUpperCase() + tab.slice(1)] || tab}
                </button>
              ))}
            </div>
          </div>

          <div className="py-8">
            {activeTab === 'description' && (
              <div className="prose max-w-none">
                <p className="text-gray-600">{product.description}</p>
              </div>
            )}

            {activeTab === 'features' && (
              <ul className="space-y-3">
                {product.features?.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-green-600 mt-0.5" />
                    <span className="text-gray-600">{feature}</span>
                  </li>
                ))}
              </ul>
            )}

            {activeTab === 'specifications' && (
              <div className="grid sm:grid-cols-2 gap-4">
                {product.specs && Object.entries(product.specs).map(([key, value]) => (
                  <div key={key} className="flex justify-between py-3 border-b border-gray-100">
                    <span className="font-medium text-[#1C1C1E]">{key}</span>
                    <span className="text-gray-600">{value}</span>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="space-y-6">
                {productReviews.length === 0 ? (
                  <p className="text-gray-500">No reviews yet. Be the first to review this product!</p>
                ) : (
                  productReviews.map(review => (
                    <div key={review.id} className="border-b border-gray-100 pb-6">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="flex items-center gap-1">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${i < review.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-200'}`}
                            />
                          ))}
                        </div>
                        <span className="font-semibold text-sm">{review.userName}</span>
                        {review.verified && (
                          <span className="text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded">Verified</span>
                        )}
                      </div>
                      <p className="text-gray-600">{review.comment}</p>
                      <p className="text-xs text-gray-400 mt-2">{review.date}</p>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-16">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl text-[#1C1C1E] font-serif">
                {t['Related Products'] || 'Related Products'}
              </h2>
              <Link
                to={`/${product.category}`}
                className="text-sm text-red-600 font-semibold hover:text-red-700"
              >
                {t['View All'] || 'View All'} →
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map(relProduct => {
                const relPrice = relProduct.salePrice || relProduct.price;
                return (
                  <Link
                    key={relProduct.id}
                    to={`/product/${relProduct.slug}`}
                    className="group bg-white border border-gray-100 rounded-sm overflow-hidden hover:shadow-lg transition-shadow"
                  >
                    <div className="aspect-square overflow-hidden bg-gray-50">
                      <img
                        src={relProduct.images[0]}
                        alt={relProduct.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-4">
                      <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">{relProduct.subcategory}</p>
                      <h3 className="font-semibold text-[#1C1C1E] group-hover:text-red-600 transition-colors mb-2">
                        {relProduct.name}
                      </h3>
                      <p className="font-bold text-red-600">{formatPrice(relPrice)}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
