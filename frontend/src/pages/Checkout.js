import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CreditCard, Truck, MapPin, ChevronLeft, Check, Lock, ShieldCheck } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useCurrency } from '../contexts/CurrencyContext';
import { useTranslation } from '../contexts/LanguageContext';
import { DELIVERY_OPTIONS } from '../lib/store';
import { toast } from 'sonner';
import axios from 'axios';

const CHECKOUT_TEXTS = [
  'Checkout', 'Back to Cart', 'Contact Information', 'Email', 'Phone',
  'Shipping Address', 'Full Name', 'Address', 'City', 'County', 'Postcode',
  'Delivery Method', 'Free', 'Payment', 'Card Number', 'Expiry Date', 'CVC', 'Name on Card',
  'Order Summary', 'Subtotal', 'Delivery', 'Total', 'Place Order',
  'Secure checkout powered by SSL encryption', 'Free delivery on orders over',
  'Your order has been placed!', 'Order Number', 'Continue Shopping',
  'Please log in to continue', 'Sign In'
];

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { formatPrice, currency } = useCurrency();
  const { t } = useTranslation(CHECKOUT_TEXTS);
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [contactInfo, setContactInfo] = useState({
    email: user?.email || '',
    phone: user?.phone || ''
  });
  
  const [shippingAddress, setShippingAddress] = useState({
    name: user?.name || '',
    line1: '',
    city: '',
    county: '',
    postcode: ''
  });
  
  const [selectedDelivery, setSelectedDelivery] = useState('standard');
  
  const [paymentInfo, setPaymentInfo] = useState({
    cardNumber: '',
    expiry: '',
    cvc: '',
    nameOnCard: ''
  });

  const [promoCode, setPromoCode] = useState('');
  const [discount, setDiscount] = useState(0);

  const deliveryOption = DELIVERY_OPTIONS.find(d => d.id === selectedDelivery);
  const deliveryPrice = subtotal >= (deliveryOption?.freeOver || 0) && deliveryOption?.freeOver > 0 ? 0 : (deliveryOption?.price || 0);
  const total = subtotal - discount + deliveryPrice;

  const applyPromoCode = async () => {
    if (!promoCode.trim()) return;
    try {
      const res = await axios.get(`${API}/promo-codes`);
      const promo = res.data.promo_codes?.find(p => p.code === promoCode.toUpperCase() && p.is_active);
      if (promo && subtotal >= promo.minOrder) {
        const discountAmount = promo.type === 'percentage' ? subtotal * (promo.discount / 100) : promo.discount;
        setDiscount(discountAmount);
        toast.success(`Promo code applied! You save ${formatPrice(discountAmount)}`);
      } else {
        toast.error('Invalid or expired promo code');
      }
    } catch {
      toast.error('Could not verify promo code');
    }
  };

  const handlePlaceOrder = async () => {
    setSubmitting(true);
    try {
      // Create order object
      const orderData = {
        userId: user?.id || 'guest',
        userName: shippingAddress.name,
        items: items.map(item => ({
          product: {
            id: item.product.id,
            name: item.product.name,
            price: item.product.price,
            salePrice: item.product.salePrice
          },
          quantity: item.quantity,
          selectedColor: item.selectedColor,
          selectedSize: item.selectedSize,
          selectedMaterial: item.selectedMaterial
        })),
        status: 'pending',
        total: total,
        subtotal: subtotal,
        delivery: deliveryPrice,
        discount: discount,
        paymentMethod: `Card ****${paymentInfo.cardNumber.slice(-4)}`,
        paymentStatus: 'pending',
        shippingAddress: {
          line1: shippingAddress.line1,
          city: shippingAddress.city,
          county: shippingAddress.county,
          postcode: shippingAddress.postcode
        },
        contactInfo: {
          email: contactInfo.email,
          phone: contactInfo.phone
        },
        deliveryMethod: selectedDelivery
      };

      // Simulate order creation (in real app, this would be a backend call)
      const generatedOrderId = `ORD-${new Date().getFullYear()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
      
      // For demo purposes, we simulate a successful order
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setOrderId(generatedOrderId);
      setOrderPlaced(true);
      clearCart();
      toast.success('Order placed successfully!');
    } catch (error) {
      toast.error('Failed to place order. Please try again.');
    }
    setSubmitting(false);
  };

  // Show login prompt if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen pt-32 pb-20 bg-gray-50">
        <div className="container mx-auto px-4 max-w-md text-center">
          <div className="bg-white rounded-sm p-8 border border-gray-100">
            <Lock className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h1 className="text-2xl text-[#1C1C1E] font-serif mb-4" data-testid="checkout-login-prompt">
              {t['Please log in to continue'] || 'Please log in to continue'}
            </h1>
            <p className="text-gray-500 mb-6">You need to be signed in to complete your purchase</p>
            <Link
              to="/login"
              className="inline-block bg-red-600 text-white px-8 py-3 font-semibold text-sm uppercase tracking-wider hover:bg-red-700 transition-colors rounded-sm"
              data-testid="checkout-signin-btn"
            >
              {t['Sign In'] || 'Sign In'}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Empty cart
  if (items.length === 0 && !orderPlaced) {
    navigate('/cart');
    return null;
  }

  // Order success screen
  if (orderPlaced) {
    return (
      <div className="min-h-screen pt-32 pb-20 bg-gray-50">
        <div className="container mx-auto px-4 max-w-md text-center">
          <div className="bg-white rounded-sm p-8 border border-gray-100">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Check className="w-8 h-8 text-green-600" />
            </div>
            <h1 className="text-2xl text-[#1C1C1E] font-serif mb-2" data-testid="order-success-title">
              {t['Your order has been placed!'] || 'Your order has been placed!'}
            </h1>
            <p className="text-gray-500 mb-6">Thank you for shopping with Barnsley Window</p>
            <div className="bg-gray-50 rounded-sm p-4 mb-6">
              <p className="text-sm text-gray-600">{t['Order Number'] || 'Order Number'}</p>
              <p className="text-lg font-bold text-[#1C1C1E]" data-testid="order-number">{orderId}</p>
            </div>
            <p className="text-sm text-gray-500 mb-6">
              A confirmation email has been sent to {contactInfo.email}
            </p>
            <Link
              to="/windows"
              className="inline-block bg-red-600 text-white px-8 py-3 font-semibold text-sm uppercase tracking-wider hover:bg-red-700 transition-colors rounded-sm"
              data-testid="continue-shopping-btn"
            >
              {t['Continue Shopping'] || 'Continue Shopping'}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-28 pb-20 bg-gray-50">
      <div className="container mx-auto px-4">
        {/* Back link */}
        <Link to="/cart" className="inline-flex items-center gap-2 text-gray-600 hover:text-red-600 mb-6 text-sm" data-testid="back-to-cart">
          <ChevronLeft className="w-4 h-4" /> {t['Back to Cart'] || 'Back to Cart'}
        </Link>

        <h1 className="text-3xl text-[#1C1C1E] font-serif mb-8" data-testid="checkout-title">
          {t['Checkout'] || 'Checkout'}
        </h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left: Forms */}
          <div className="lg:col-span-2 space-y-6">
            {/* Step indicators */}
            <div className="flex items-center gap-2 mb-6">
              {[1, 2, 3].map(s => (
                <div key={s} className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    step >= s ? 'bg-red-600 text-white' : 'bg-gray-200 text-gray-500'
                  }`}>
                    {step > s ? <Check className="w-4 h-4" /> : s}
                  </div>
                  {s < 3 && <div className={`w-12 h-0.5 ${step > s ? 'bg-red-600' : 'bg-gray-200'}`} />}
                </div>
              ))}
            </div>

            {/* Step 1: Contact & Shipping */}
            {step === 1 && (
              <div className="space-y-6">
                {/* Contact Information */}
                <div className="bg-white rounded-sm p-6 border border-gray-100">
                  <h2 className="text-lg font-semibold text-[#1C1C1E] mb-4 flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-red-600" />
                    {t['Contact Information'] || 'Contact Information'}
                  </h2>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1.5">{t['Email'] || 'Email'}</label>
                      <input
                        type="email"
                        value={contactInfo.email}
                        onChange={e => setContactInfo({ ...contactInfo, email: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-red-600 outline-none"
                        data-testid="checkout-email"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5">{t['Phone'] || 'Phone'}</label>
                      <input
                        type="tel"
                        value={contactInfo.phone}
                        onChange={e => setContactInfo({ ...contactInfo, phone: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-red-600 outline-none"
                        data-testid="checkout-phone"
                      />
                    </div>
                  </div>
                </div>

                {/* Shipping Address */}
                <div className="bg-white rounded-sm p-6 border border-gray-100">
                  <h2 className="text-lg font-semibold text-[#1C1C1E] mb-4 flex items-center gap-2">
                    <Truck className="w-5 h-5 text-red-600" />
                    {t['Shipping Address'] || 'Shipping Address'}
                  </h2>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-1.5">{t['Full Name'] || 'Full Name'}</label>
                      <input
                        type="text"
                        value={shippingAddress.name}
                        onChange={e => setShippingAddress({ ...shippingAddress, name: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-red-600 outline-none"
                        data-testid="checkout-name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5">{t['Address'] || 'Address'}</label>
                      <input
                        type="text"
                        value={shippingAddress.line1}
                        onChange={e => setShippingAddress({ ...shippingAddress, line1: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-red-600 outline-none"
                        placeholder="Street address"
                        data-testid="checkout-address"
                      />
                    </div>
                    <div className="grid sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1.5">{t['City'] || 'City'}</label>
                        <input
                          type="text"
                          value={shippingAddress.city}
                          onChange={e => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                          className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-red-600 outline-none"
                          data-testid="checkout-city"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1.5">{t['County'] || 'County'}</label>
                        <input
                          type="text"
                          value={shippingAddress.county}
                          onChange={e => setShippingAddress({ ...shippingAddress, county: e.target.value })}
                          className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-red-600 outline-none"
                          data-testid="checkout-county"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1.5">{t['Postcode'] || 'Postcode'}</label>
                        <input
                          type="text"
                          value={shippingAddress.postcode}
                          onChange={e => setShippingAddress({ ...shippingAddress, postcode: e.target.value })}
                          className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-red-600 outline-none"
                          data-testid="checkout-postcode"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setStep(2)}
                  disabled={!contactInfo.email || !shippingAddress.name || !shippingAddress.line1 || !shippingAddress.city || !shippingAddress.postcode}
                  className="w-full bg-red-600 text-white py-4 font-semibold text-sm uppercase tracking-wider hover:bg-red-700 transition-colors rounded-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  data-testid="checkout-continue-step1"
                >
                  Continue to Delivery
                </button>
              </div>
            )}

            {/* Step 2: Delivery */}
            {step === 2 && (
              <div className="space-y-6">
                <div className="bg-white rounded-sm p-6 border border-gray-100">
                  <h2 className="text-lg font-semibold text-[#1C1C1E] mb-4 flex items-center gap-2">
                    <Truck className="w-5 h-5 text-red-600" />
                    {t['Delivery Method'] || 'Delivery Method'}
                  </h2>
                  <div className="space-y-3">
                    {DELIVERY_OPTIONS.map(option => {
                      const isFree = subtotal >= option.freeOver && option.freeOver > 0;
                      return (
                        <label
                          key={option.id}
                          className={`flex items-center justify-between p-4 border rounded-sm cursor-pointer transition-colors ${
                            selectedDelivery === option.id ? 'border-red-600 bg-red-50' : 'border-gray-200 hover:border-gray-300'
                          }`}
                          data-testid={`delivery-option-${option.id}`}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="radio"
                              name="delivery"
                              value={option.id}
                              checked={selectedDelivery === option.id}
                              onChange={() => setSelectedDelivery(option.id)}
                              className="accent-red-600"
                            />
                            <div>
                              <p className="font-medium text-[#1C1C1E]">{option.name}</p>
                              <p className="text-sm text-gray-500">{option.description}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            {option.price === 0 ? (
                              <span className="font-semibold text-green-600">{t['Free'] || 'Free'}</span>
                            ) : isFree ? (
                              <div>
                                <span className="font-semibold text-green-600">{t['Free'] || 'Free'}</span>
                                <p className="text-xs text-gray-400 line-through">{formatPrice(option.price)}</p>
                              </div>
                            ) : (
                              <span className="font-semibold">{formatPrice(option.price)}</span>
                            )}
                          </div>
                        </label>
                      );
                    })}
                  </div>
                  {deliveryOption?.freeOver > 0 && subtotal < deliveryOption.freeOver && (
                    <p className="text-sm text-gray-500 mt-4">
                      {t['Free delivery on orders over'] || 'Free delivery on orders over'} {formatPrice(deliveryOption.freeOver)}
                    </p>
                  )}
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => setStep(1)}
                    className="px-6 py-4 border border-gray-200 font-semibold text-sm uppercase tracking-wider hover:border-gray-400 transition-colors rounded-sm"
                  >
                    Back
                  </button>
                  <button
                    onClick={() => setStep(3)}
                    className="flex-1 bg-red-600 text-white py-4 font-semibold text-sm uppercase tracking-wider hover:bg-red-700 transition-colors rounded-sm"
                    data-testid="checkout-continue-step2"
                  >
                    Continue to Payment
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Payment */}
            {step === 3 && (
              <div className="space-y-6">
                <div className="bg-white rounded-sm p-6 border border-gray-100">
                  <h2 className="text-lg font-semibold text-[#1C1C1E] mb-4 flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-red-600" />
                    {t['Payment'] || 'Payment'}
                  </h2>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-1.5">{t['Card Number'] || 'Card Number'}</label>
                      <input
                        type="text"
                        value={paymentInfo.cardNumber}
                        onChange={e => setPaymentInfo({ ...paymentInfo, cardNumber: e.target.value.replace(/\D/g, '').slice(0, 16) })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-red-600 outline-none"
                        placeholder="1234 5678 9012 3456"
                        data-testid="checkout-card-number"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1.5">{t['Expiry Date'] || 'Expiry Date'}</label>
                        <input
                          type="text"
                          value={paymentInfo.expiry}
                          onChange={e => setPaymentInfo({ ...paymentInfo, expiry: e.target.value })}
                          className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-red-600 outline-none"
                          placeholder="MM/YY"
                          data-testid="checkout-expiry"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1.5">{t['CVC'] || 'CVC'}</label>
                        <input
                          type="text"
                          value={paymentInfo.cvc}
                          onChange={e => setPaymentInfo({ ...paymentInfo, cvc: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                          className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-red-600 outline-none"
                          placeholder="123"
                          data-testid="checkout-cvc"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5">{t['Name on Card'] || 'Name on Card'}</label>
                      <input
                        type="text"
                        value={paymentInfo.nameOnCard}
                        onChange={e => setPaymentInfo({ ...paymentInfo, nameOnCard: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-red-600 outline-none"
                        data-testid="checkout-name-on-card"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-4 text-xs text-gray-500">
                    <ShieldCheck className="w-4 h-4" />
                    {t['Secure checkout powered by SSL encryption'] || 'Secure checkout powered by SSL encryption'}
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => setStep(2)}
                    className="px-6 py-4 border border-gray-200 font-semibold text-sm uppercase tracking-wider hover:border-gray-400 transition-colors rounded-sm"
                  >
                    Back
                  </button>
                  <button
                    onClick={handlePlaceOrder}
                    disabled={submitting || !paymentInfo.cardNumber || !paymentInfo.expiry || !paymentInfo.cvc || !paymentInfo.nameOnCard}
                    className="flex-1 bg-red-600 text-white py-4 font-semibold text-sm uppercase tracking-wider hover:bg-red-700 transition-colors rounded-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    data-testid="place-order-btn"
                  >
                    {submitting ? 'Processing...' : (
                      <>
                        <Lock className="w-4 h-4" />
                        {t['Place Order'] || 'Place Order'} - {formatPrice(total)}
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right: Order Summary */}
          <div>
            <div className="bg-white rounded-sm p-6 border border-gray-100 sticky top-28">
              <h2 className="text-lg font-semibold text-[#1C1C1E] mb-4">
                {t['Order Summary'] || 'Order Summary'}
              </h2>
              
              {/* Items */}
              <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
                {items.map(item => {
                  const price = item.configPrice || item.product.salePrice || item.product.price;
                  return (
                    <div key={item.product.id} className="flex gap-3">
                      <img src={item.product.images[0]} alt={item.product.name} className="w-16 h-16 object-cover rounded-sm" />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-[#1C1C1E] truncate">{item.product.name}</p>
                        <p className="text-xs text-gray-500">{item.selectedColor} / {item.selectedSize}</p>
                        <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                      </div>
                      <p className="font-semibold text-sm">{formatPrice(price * item.quantity)}</p>
                    </div>
                  );
                })}
              </div>

              {/* Promo Code */}
              <div className="flex gap-2 mb-4">
                <input
                  type="text"
                  value={promoCode}
                  onChange={e => setPromoCode(e.target.value)}
                  placeholder="Promo code"
                  className="flex-1 px-3 py-2 border border-gray-200 rounded-sm text-sm focus:border-red-600 outline-none"
                  data-testid="promo-code-input"
                />
                <button
                  onClick={applyPromoCode}
                  className="px-4 py-2 bg-gray-100 text-sm font-medium hover:bg-gray-200 rounded-sm transition-colors"
                  data-testid="apply-promo-btn"
                >
                  Apply
                </button>
              </div>

              {/* Totals */}
              <div className="border-t border-gray-100 pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">{t['Subtotal'] || 'Subtotal'}</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Discount</span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">{t['Delivery'] || 'Delivery'}</span>
                  <span>{deliveryPrice === 0 ? <span className="text-green-600">{t['Free'] || 'Free'}</span> : formatPrice(deliveryPrice)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold pt-2 border-t border-gray-100">
                  <span>{t['Total'] || 'Total'}</span>
                  <span className="text-red-600">{formatPrice(total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
