import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import am from './am';
import { interpolate, translate } from './translate';

const DICTIONARIES = { en: {}, am };
export const LANGUAGES = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'am', label: 'አማርኛ', short: 'አማ' },
];
const STORAGE_KEY = 'lang';

const readStoredLang = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return DICTIONARIES[stored] ? stored : 'en';
  } catch {
    return 'en';
  }
};

const fallback = { lang: 'en', setLang: () => {}, languages: LANGUAGES, t: (text, vars) => interpolate(String(text ?? ''), vars) };
const I18nContext = createContext(fallback);

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(readStoredLang);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((code) => {
    if (!DICTIONARIES[code]) return;
    setLangState(code);
    try {
      localStorage.setItem(STORAGE_KEY, code);
    } catch {
      // storage unavailable: the choice just lasts for this visit
    }
  }, []);

  const value = useMemo(() => {
    const dictionary = DICTIONARIES[lang];
    const t = (text, vars) => translate(dictionary, text, vars);
    return { lang, setLang, languages: LANGUAGES, t };
  }, [lang, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);
