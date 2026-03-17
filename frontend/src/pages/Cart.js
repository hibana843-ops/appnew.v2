import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useTranslation } from '../contexts/LanguageContext';
import { useCurrency } from '../contexts/CurrencyContext';

const CART_TEXTS = [
  'Shopping Cart', 'Your cart is empty', 'Continue Shopping', 'Product', 'Price', 'Quantity', 'Total', 'Remove',
  'Subtotal', 'Delivery', 'Calculated at checkout', 'Order Total', 'Proceed to Checkout'
];

export default function Cart() {
  const { items, updateQuantity, removeItem, subtotal } = useCart();
  const { t } = useTranslation(CART_TEXTS);
  const { formatPrice } = useCurrency();

  if (items.length === 0) {
    return (
      <div className="min-h-screen pt-32 pb-20">
        <div className="container mx-auto px-4 text-center">
          <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h1 className="text-2xl text-[#1C1C1E] font-serif mb-2" data-testid="empty-cart-title">{t['Your cart is empty'] || 'Your cart is empty'}</h1>
          <Link to="/windows" className="inline-block mt-4 bg-red-600 text-white px-6 py-3 font-semibold text-sm uppercase tracking-wider hover:bg-red-700 transition-colors rounded-sm">
            {t['Continue Shopping'] || 'Continue Shopping'}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-32 pb-20">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl text-[#1C1C1E] font-serif mb-8" data-testid="cart-title">{t['Shopping Cart'] || 'Shopping Cart'}</h1>
        
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <div className="bg-white border border-gray-100 rounded-sm overflow-hidden">
              <div className="hidden sm:grid grid-cols-12 gap-4 px-6 py-4 bg-gray-50 text-sm font-semibold text-gray-600">
                <div className="col-span-6">{t['Product'] || 'Product'}</div>
                <div className="col-span-2 text-center">{t['Price'] || 'Price'}</div>
                <div className="col-span-2 text-center">{t['Quantity'] || 'Quantity'}</div>
                <div className="col-span-2 text-right">{t['Total'] || 'Total'}</div>
              </div>
              {items.map((item) => {
                const price = item.configPrice || item.product.salePrice || item.product.price;
                return (
                  <div key={item.product.id} className="grid sm:grid-cols-12 gap-4 px-6 py-6 border-b border-gray-100 items-center" data-testid={`cart-item-${item.product.id}`}>
                    <div className="col-span-6 flex gap-4">
                      <img src={item.product.images[0]} alt={item.product.name} className="w-20 h-20 object-cover rounded-sm" />
                      <div>
                        <h3 className="font-semibold text-[#1C1C1E]">{item.product.name}</h3>
                        <p className="text-sm text-gray-500">{item.selectedColor} / {item.selectedSize}</p>
                        <button onClick={() => removeItem(item.product.id)} className="text-sm text-red-600 hover:underline mt-1 flex items-center gap-1">
                          <Trash2 className="w-3 h-3" /> {t['Remove'] || 'Remove'}
                        </button>
                      </div>
                    </div>
                    <div className="col-span-2 text-center font-semibold">{formatPrice(price)}</div>
                    <div className="col-span-2 flex items-center justify-center gap-2">
                      <button onClick={() => updateQuantity(item.product.id, item.quantity - 1)} className="w-8 h-8 border border-gray-200 flex items-center justify-center rounded-sm hover:border-red-600">
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-8 text-center">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.product.id, item.quantity + 1)} className="w-8 h-8 border border-gray-200 flex items-center justify-center rounded-sm hover:border-red-600">
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="col-span-2 text-right font-bold text-red-600">{formatPrice(price * item.quantity)}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Order Summary */}
          <div>
            <div className="bg-white border border-gray-100 rounded-sm p-6">
              <h2 className="text-xl font-serif text-[#1C1C1E] mb-6">{t['Order Total'] || 'Order Total'}</h2>
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">{t['Subtotal'] || 'Subtotal'}</span>
                  <span className="font-semibold">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">{t['Delivery'] || 'Delivery'}</span>
                  <span className="text-gray-500">{t['Calculated at checkout'] || 'Calculated at checkout'}</span>
                </div>
              </div>
              <div className="border-t border-gray-100 pt-4 mb-6">
                <div className="flex justify-between text-lg font-bold">
                  <span>{t['Total'] || 'Total'}</span>
                  <span className="text-red-600">{formatPrice(subtotal)}</span>
                </div>
              </div>
              <Link to="/checkout" className="block w-full bg-red-600 text-white py-4 text-center font-semibold text-sm uppercase tracking-wider hover:bg-red-700 transition-colors rounded-sm" data-testid="checkout-btn">
                {t['Proceed to Checkout'] || 'Proceed to Checkout'}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
