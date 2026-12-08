import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { useAppSelector } from '@/app/store';
import ar from '@/i18n/locales/ar.json';
import en from '@/i18n/locales/en.json';

const LANGUAGES = ['en', 'ar'] as const;
export type Language = (typeof LANGUAGES)[number];

type Direction = 'ltr' | 'rtl';

interface LanguageConfig {
  direction: Direction;
  /** Locale passed to Intl formatters. Arabic keeps Western digits. */
  intlLocale: string;
  nativeName: string;
  /** English name, used when telling the AI which language to write in. */
  englishName: string;
}

export const LANGUAGE_CONFIG: Record<Language, LanguageConfig> = {
  en: { direction: 'ltr', intlLocale: 'en-US', nativeName: 'English', englishName: 'English' },
  ar: { direction: 'rtl', intlLocale: 'ar-u-nu-latn', nativeName: 'العربية', englishName: 'Arabic' },
};

export function isLanguage(value: unknown): value is Language {
  return LANGUAGES.includes(value as Language);
}

export function otherLanguage(language: Language): Language {
  return language === 'en' ? 'ar' : 'en';
}

/** Active language plus its direction and Intl locale. */
export function useLanguage() {
  const language = useAppSelector((state) => state.preferences.language);
  return { language, ...LANGUAGE_CONFIG[language] };
}

const defaultNS = 'translation';
const resources = { en: { translation: en }, ar: { translation: ar } } as const;

/** Initialises i18next once, starting in the persisted language. */
export function initI18n(language: Language): typeof i18n {
  void i18n.use(initReactI18next).init({
    resources,
    lng: language,
    fallbackLng: 'en',
    defaultNS,
    interpolation: { escapeValue: false },
    returnNull: false,
    returnEmptyString: true,
  });
  return i18n;
}

export { i18n };
