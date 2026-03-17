import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { useLanguage } from '../contexts/LanguageContext';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// Get localized product data based on current language
export function getLocalizedProduct(product, language) {
  if (!product) return null;
  if (language === 'en' || !product.translations || !product.translations[language]) {
    return product;
  }
  
  const translation = product.translations[language];
  return {
    ...product,
    name: translation.name || product.name,
    description: translation.description || product.description,
    badge: translation.badge || product.badge,
    type: translation.type || product.type,
    features: translation.features || product.features,
  };
}

export function useLocalizedProducts(category = null) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { language } = useLanguage();

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = {};
        if (category) params.category = category;
        const res = await axios.get(`${API}/products`, { params });
        setProducts(res.data.products || []);
        setError(null);
      } catch (err) {
        console.error('Error fetching products:', err);
        setError(err.message);
      }
      setLoading(false);
    };

    fetchProducts();
  }, [category]);

  const localizedProducts = useMemo(() => {
    return products.map(product => getLocalizedProduct(product, language));
  }, [products, language]);

  return { products: localizedProducts, loading, error, refetch: () => {} };
}

export function useLocalizedProduct(productId) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const { language } = useLanguage();

  useEffect(() => {
    const fetchProduct = async () => {
      if (!productId) return;
      setLoading(true);
      try {
        const res = await axios.get(`${API}/products/${productId}`);
        setProduct(res.data.product);
      } catch (err) {
        console.error('Error fetching product:', err);
      }
      setLoading(false);
    };

    fetchProduct();
  }, [productId]);

  const localizedProduct = useMemo(() => {
    return getLocalizedProduct(product, language);
  }, [product, language]);

  return { product: localizedProduct, loading };
}

export default useLocalizedProducts;
