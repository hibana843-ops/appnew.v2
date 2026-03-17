import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// Supported currencies with symbols and exchange rates (base: GBP)
export const CURRENCIES = {
  GBP: { code: 'GBP', symbol: '£', name: 'British Pound', rate: 1 },
  EUR: { code: 'EUR', symbol: '€', name: 'Euro', rate: 1.17 },
  USD: { code: 'USD', symbol: '$', name: 'US Dollar', rate: 1.27 },
  PLN: { code: 'PLN', symbol: 'zł', name: 'Polish Złoty', rate: 5.05 },
  UAH: { code: 'UAH', symbol: '₴', name: 'Ukrainian Hryvnia', rate: 47.5 },
  RUB: { code: 'RUB', symbol: '₽', name: 'Russian Ruble', rate: 115 },
};

const DEFAULT_CURRENCY = 'GBP';
const STORAGE_KEY = 'barnsley_currency';

const CurrencyContext = createContext(null);

export function CurrencyProvider({ children }) {
  const [currency, setCurrencyState] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && CURRENCIES[stored]) {
      return stored;
    }
    return DEFAULT_CURRENCY;
  });

  const [exchangeRates, setExchangeRates] = useState(CURRENCIES);

  // Fetch live exchange rates (optional - uses fallback rates if API fails)
  useEffect(() => {
    const fetchRates = async () => {
      try {
        const res = await axios.get(`${API}/exchange-rates`);
        if (res.data.rates) {
          setExchangeRates(prev => {
            const updated = { ...prev };
            Object.keys(res.data.rates).forEach(code => {
              if (updated[code]) {
                updated[code] = { ...updated[code], rate: res.data.rates[code] };
              }
            });
            return updated;
          });
        }
      } catch (err) {
        // Use default rates
      }
    };
    fetchRates();
  }, []);

  const setCurrency = useCallback((newCurrency) => {
    if (!CURRENCIES[newCurrency]) return;
    setCurrencyState(newCurrency);
    localStorage.setItem(STORAGE_KEY, newCurrency);
  }, []);

  // Convert price from GBP to selected currency
  const convertPrice = useCallback((priceInGBP) => {
    if (!priceInGBP || isNaN(priceInGBP)) return 0;
    const rate = exchangeRates[currency]?.rate || 1;
    return Math.round(priceInGBP * rate * 100) / 100;
  }, [currency, exchangeRates]);

  // Format price with currency symbol
  const formatPrice = useCallback((priceInGBP) => {
    const converted = convertPrice(priceInGBP);
    const currencyInfo = CURRENCIES[currency] || CURRENCIES.GBP;
    
    // Format based on currency
    if (currency === 'EUR' || currency === 'PLN') {
      return `${converted.toLocaleString('de-DE', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} ${currencyInfo.symbol}`;
    }
    return `${currencyInfo.symbol}${converted.toLocaleString('en-GB', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  }, [currency, convertPrice]);

  const currencyInfo = CURRENCIES[currency] || CURRENCIES.GBP;

  return (
    <CurrencyContext.Provider value={{
      currency,
      setCurrency,
      currencyInfo,
      currencies: Object.values(CURRENCIES),
      convertPrice,
      formatPrice,
      exchangeRates
    }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within CurrencyProvider');
  }
  return context;
}

export default CurrencyContext;
