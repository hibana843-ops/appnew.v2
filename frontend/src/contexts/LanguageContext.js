import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';
import { getStaticTranslation, getStaticTranslations } from '../lib/translations';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Supported languages
export const LANGUAGES = {
  en: { code: 'en', name: 'English', native: 'English', flag: '🇬🇧' },
  pl: { code: 'pl', name: 'Polish', native: 'Polski', flag: '🇵🇱' },
  de: { code: 'de', name: 'German', native: 'Deutsch', flag: '🇩🇪' },
  es: { code: 'es', name: 'Spanish', native: 'Español', flag: '🇪🇸' },
  ru: { code: 'ru', name: 'Russian', native: 'Русский', flag: '🇷🇺' },
  uk: { code: 'uk', name: 'Ukrainian', native: 'Українська', flag: '🇺🇦' },
  fr: { code: 'fr', name: 'French', native: 'Français', flag: '🇫🇷' }
};

const DEFAULT_LANGUAGE = 'en';
const STORAGE_KEY = 'barnsley_language';

const LanguageContext = createContext(null);

// Translation cache (in-memory for current session)
const translationCache = new Map();

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    // Check URL for language prefix
    const pathLang = window.location.pathname.split('/')[1];
    if (LANGUAGES[pathLang]) {
      return pathLang;
    }
    // Check localStorage
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && LANGUAGES[stored]) {
      return stored;
    }
    // Check browser language
    const browserLang = navigator.language.split('-')[0];
    if (LANGUAGES[browserLang]) {
      return browserLang;
    }
    return DEFAULT_LANGUAGE;
  });

  const [translations, setTranslations] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [userId, setUserId] = useState(null);

  // Save language preference
  const setLanguage = useCallback(async (newLang) => {
    if (!LANGUAGES[newLang]) return;
    
    setLanguageState(newLang);
    localStorage.setItem(STORAGE_KEY, newLang);
    
    // Update URL if needed
    const currentPath = window.location.pathname;
    const pathParts = currentPath.split('/').filter(Boolean);
    const currentLangInPath = LANGUAGES[pathParts[0]] ? pathParts[0] : null;
    
    let newPath;
    if (newLang === DEFAULT_LANGUAGE) {
      // Remove language prefix for default language
      if (currentLangInPath) {
        pathParts.shift();
      }
      newPath = '/' + pathParts.join('/');
    } else {
      // Add or replace language prefix
      if (currentLangInPath) {
        pathParts[0] = newLang;
      } else {
        pathParts.unshift(newLang);
      }
      newPath = '/' + pathParts.join('/');
    }
    
    if (newPath !== currentPath) {
      window.history.pushState({}, '', newPath || '/');
    }
    
    // Save to backend if user is logged in
    if (userId) {
      try {
        await axios.post(`${API}/user/language`, {
          user_id: userId,
          language: newLang
        });
      } catch (err) {
        console.error('Failed to save language preference:', err);
      }
    }
  }, [userId]);

  // Load user's language preference when they log in
  const loadUserLanguage = useCallback(async (uid) => {
    setUserId(uid);
    try {
      const response = await axios.get(`${API}/user/language/${uid}`);
      if (response.data.language && response.data.language !== language) {
        setLanguage(response.data.language);
      }
    } catch (err) {
      console.error('Failed to load user language:', err);
    }
  }, [language, setLanguage]);

  // Translate a single text
  const translate = useCallback(async (text, context = 'general') => {
    if (!text || language === 'en') return text;
    
    const cacheKey = `${language}:${text}`;
    if (translationCache.has(cacheKey)) {
      return translationCache.get(cacheKey);
    }
    
    try {
      const response = await axios.post(`${API}/translate`, {
        text,
        target_lang: language,
        source_lang: 'en',
        context
      });
      
      const translated = response.data.translated;
      translationCache.set(cacheKey, translated);
      return translated;
    } catch (err) {
      console.error('Translation error:', err);
      return text;
    }
  }, [language]);

  // Batch translate multiple texts
  const translateBatch = useCallback(async (texts, context = 'general') => {
    if (!texts || texts.length === 0 || language === 'en') {
      return texts.reduce((acc, text) => ({ ...acc, [text]: text }), {});
    }
    
    // Check cache first
    const uncached = [];
    const result = {};
    
    for (const text of texts) {
      const cacheKey = `${language}:${text}`;
      if (translationCache.has(cacheKey)) {
        result[text] = translationCache.get(cacheKey);
      } else {
        uncached.push(text);
      }
    }
    
    if (uncached.length === 0) {
      return result;
    }
    
    try {
      const response = await axios.post(`${API}/translate/batch`, {
        texts: uncached,
        target_lang: language,
        source_lang: 'en',
        context
      });
      
      const translations = response.data.translations;
      for (const [original, translated] of Object.entries(translations)) {
        const cacheKey = `${language}:${original}`;
        translationCache.set(cacheKey, translated);
        result[original] = translated;
      }
      
      return result;
    } catch (err) {
      console.error('Batch translation error:', err);
      return texts.reduce((acc, text) => ({ ...acc, [text]: text }), {});
    }
  }, [language]);

  // Get current language info
  const languageInfo = LANGUAGES[language] || LANGUAGES[DEFAULT_LANGUAGE];

  // Get path without language prefix
  const getPathWithoutLang = useCallback((path) => {
    const parts = path.split('/').filter(Boolean);
    if (LANGUAGES[parts[0]]) {
      parts.shift();
    }
    return '/' + parts.join('/');
  }, []);

  // Get path with current language prefix
  const getLocalizedPath = useCallback((path) => {
    const cleanPath = getPathWithoutLang(path);
    if (language === DEFAULT_LANGUAGE) {
      return cleanPath || '/';
    }
    return `/${language}${cleanPath}`;
  }, [language, getPathWithoutLang]);

  return (
    <LanguageContext.Provider value={{
      language,
      setLanguage,
      languageInfo,
      languages: Object.values(LANGUAGES),
      translate,
      translateBatch,
      isLoading,
      loadUserLanguage,
      getLocalizedPath,
      getPathWithoutLang
    }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
}

// Hook for translated static texts
export function useTranslation(texts) {
  const { language, translateBatch } = useLanguage();
  const [translated, setTranslated] = useState({});
  const [loading, setLoading] = useState(true);

  // Memoize the texts array to prevent unnecessary re-renders
  const textsKey = useMemo(() => texts.join('|'), [texts]);

  useEffect(() => {
    let mounted = true;
    
    const doTranslate = async () => {
      // For English, just return original texts
      if (language === 'en') {
        setTranslated(texts.reduce((acc, t) => ({ ...acc, [t]: t }), {}));
        setLoading(false);
        return;
      }
      
      // First, try to get static translations (instant)
      const staticTranslations = getStaticTranslations(language);
      const result = {};
      const needsApiTranslation = [];
      
      for (const text of texts) {
        const staticTrans = staticTranslations[text];
        if (staticTrans) {
          result[text] = staticTrans;
        } else {
          needsApiTranslation.push(text);
          result[text] = text; // Fallback to original while loading
        }
      }
      
      // Set static translations immediately
      if (mounted) {
        setTranslated(result);
      }
      
      // If all texts have static translations, we're done
      if (needsApiTranslation.length === 0) {
        setLoading(false);
        return;
      }
      
      // Fetch remaining translations from API
      setLoading(true);
      try {
        const apiResult = await translateBatch(needsApiTranslation);
        if (mounted) {
          setTranslated(prev => ({ ...prev, ...apiResult }));
        }
      } catch (err) {
        console.error('Translation error:', err);
      }
      
      if (mounted) {
        setLoading(false);
      }
    };
    
    doTranslate();
    
    return () => { mounted = false; };
  }, [language, textsKey, translateBatch]);

  return { t: translated, loading };
}

export default LanguageContext;
