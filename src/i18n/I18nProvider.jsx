import { createContext, useCallback, useContext, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import ar from './ar';
import en from './en';
import { fmt } from '../lib/format';
import { SITE_URL } from '../data/content';

export const LANGS = ['ar', 'en'];
const DICTS = { ar, en };
const STORAGE_KEY = 'idea2-lang';

export function preferredLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (LANGS.includes(saved)) return saved;
  } catch {
    /* storage unavailable */
  }
  return (navigator.language || '').toLowerCase().startsWith('en') ? 'en' : 'ar';
}

const I18nContext = createContext(null);

const setMeta = (selector, attr, value) => {
  const el = document.head.querySelector(selector);
  if (el) el.setAttribute(attr, value);
};

/**
 * Language comes from the first URL segment (/ar/..., /en/...).
 * `route` is the path without the language prefix, e.g. "/brief".
 */
export function I18nProvider({ children }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const seg = pathname.split('/')[1];
  const hasLang = LANGS.includes(seg);
  const lang = hasLang ? seg : preferredLang();
  const route = (hasLang ? pathname.slice(seg.length + 1) : pathname) || '/';
  const m = DICTS[lang];
  const dir = lang === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = dir;
    document.title = m.meta.title;
    setMeta('meta[name="description"]', 'content', m.meta.description);
    setMeta('meta[property="og:title"]', 'content', m.meta.title);
    setMeta('meta[property="og:description"]', 'content', m.meta.description);
    setMeta('link[rel="canonical"]', 'href', `${SITE_URL}/${lang}${route === '/' ? '' : route}`);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      /* ignore */
    }
  }, [lang, dir, m, route]);

  const t = useCallback(
    (key, params) => {
      const value = key.split('.').reduce((o, k) => (o == null ? o : o[k]), m);
      if (typeof value !== 'string') return key;
      return params ? value.replace(/\{(\w+)\}/g, (_, k) => (params[k] ?? `{${k}}`)) : value;
    },
    [m]
  );

  const path = useCallback((p = '/') => `/${lang}${p === '/' ? '' : p}`, [lang]);

  const switchLang = useCallback(() => {
    const next = lang === 'ar' ? 'en' : 'ar';
    navigate(`/${next}${route === '/' ? '' : route}`);
  }, [lang, route, navigate]);

  const money = useCallback((n) => (lang === 'ar' ? `${fmt(n)} ${m.common.currency}` : `${m.common.currency} ${fmt(n)}`), [lang, m]);

  const value = useMemo(
    () => ({ lang, dir, isRTL: dir === 'rtl', m, t, path, route, switchLang, money }),
    [lang, dir, m, t, path, route, switchLang, money]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>');
  return ctx;
}
