import { createContext, useContext, useState, useCallback } from 'react';

// Cart Item structure
// { product, quantity, selectedColor, selectedSize, selectedMaterial, customOptions, configPrice }

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [promoCode, setPromoCode] = useState('');
  const [promoDiscount, setPromoDiscount] = useState(0);

  const addItem = useCallback((product, options = {}) => {
    setItems(prev => {
      const existing = prev.find(i => 
        i.product.id === product.id && 
        i.selectedColor === options.selectedColor && 
        i.selectedSize === options.selectedSize
      );
      
      if (existing) {
        return prev.map(i =>
          i.product.id === product.id && 
          i.selectedColor === options.selectedColor && 
          i.selectedSize === options.selectedSize
            ? { ...i, quantity: i.quantity + (options.quantity || 1) }
            : i
        );
      }
      
      return [...prev, { 
        product, 
        quantity: options.quantity || 1,
        selectedColor: options.selectedColor || product.colors?.[0] || '',
        selectedSize: options.selectedSize || product.sizes?.[0] || '',
        selectedMaterial: options.selectedMaterial || product.materials?.[0] || '',
        customOptions: options.customOptions || {},
        configPrice: options.configPrice
      }];
    });
  }, []);

  const removeItem = useCallback((productId) => {
    setItems(prev => prev.filter(i => i.product.id !== productId));
  }, []);

  const updateQuantity = useCallback((productId, quantity) => {
    if (quantity <= 0) {
      setItems(prev => prev.filter(i => i.product.id !== productId));
    } else {
      setItems(prev => prev.map(i => 
        i.product.id === productId ? { ...i, quantity } : i
      ));
    }
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setPromoCode('');
    setPromoDiscount(0);
  }, []);

  const subtotal = items.reduce((sum, item) => {
    const price = item.configPrice || item.product.salePrice || item.product.price;
    return sum + price * item.quantity;
  }, 0);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const applyPromo = useCallback((code) => {
    const codes = { 
      'WELCOME10': 10, 
      'SPRING25': 25, 
      'SAVE50': 50, 
      'DOORS20': 20 
    };
    
    const upperCode = code.toUpperCase();
    if (codes[upperCode]) {
      setPromoCode(upperCode);
      const disc = codes[upperCode];
      setPromoDiscount(disc <= 50 && upperCode !== 'SAVE50' ? subtotal * disc / 100 : disc);
      return true;
    }
    return false;
  }, [subtotal]);

  return (
    <CartContext.Provider value={{
      items,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      itemCount,
      subtotal,
      promoCode,
      promoDiscount,
      setPromoCode,
      applyPromo
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
}

export default CartContext;
