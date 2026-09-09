import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { createContext, PropsWithChildren, useContext, useEffect, useMemo, useState } from 'react';

import {
  LANGUAGE_STORAGE_KEY,
  LanguageCode,
  languageCodes,
  translations,
} from './translations';

type TranslationSection = keyof typeof translations.en;
type TranslationKey<TSection extends TranslationSection> = keyof (typeof translations.en)[TSection];

type LanguageContextValue = {
  isLanguageSelected: boolean;
  language: LanguageCode;
  locale: string;
  setLanguage: (language: LanguageCode) => Promise<void>;
  setSystemLanguage: () => Promise<void>;
  systemLanguage: LanguageCode;
  t: <TSection extends TranslationSection>(
    section: TSection,
    key: TranslationKey<TSection>,
  ) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);
let currentLanguage: LanguageCode = normalizeDeviceLanguage(getLocales()[0]?.languageTag);

function getDeviceLanguage() {
  return normalizeDeviceLanguage(getLocales()[0]?.languageTag);
}

function getTranslatedValue<TSection extends TranslationSection>(
  language: LanguageCode,
  section: TSection,
  key: TranslationKey<TSection>,
) {
  const translatedLanguage = language in translations ? language : 'en';
  const dictionary = translations[translatedLanguage as keyof typeof translations] as typeof translations.en;

  return String(dictionary[section][key] ?? translations.en[section][key]);
}

function isLanguageCode(value: string | null | undefined): value is LanguageCode {
  return languageCodes.includes(value as LanguageCode);
}

function normalizeDeviceLanguage(languageTag: string | null | undefined): LanguageCode {
  if (!languageTag) {
    return 'en';
  }

  if (languageTag.startsWith('zh-Hans')) {
    return 'zh-Hans';
  }

  if (languageTag.startsWith('zh-Hant')) {
    return 'zh-Hant';
  }

  if (languageTag.toLowerCase() === 'pt-br') {
    return 'pt-BR';
  }

  const baseLanguage = languageTag.split('-')[0];

  return isLanguageCode(baseLanguage) ? baseLanguage : 'en';
}

export function LanguageProvider({ children }: PropsWithChildren) {
  const [language, setLanguageState] = useState<LanguageCode>(() =>
    currentLanguage,
  );
  const [isLanguageSelected, setIsLanguageSelected] = useState(false);
  const [systemLanguage, setSystemLanguageState] = useState<LanguageCode>(() => getDeviceLanguage());
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let isMounted = true;

    AsyncStorage.getItem(LANGUAGE_STORAGE_KEY)
      .then((storedLanguage) => {
        const nextSystemLanguage = getDeviceLanguage();
        setSystemLanguageState(nextSystemLanguage);

        if (isMounted && isLanguageCode(storedLanguage)) {
          currentLanguage = storedLanguage;
          setLanguageState(storedLanguage);
          setIsLanguageSelected(true);
          return;
        }

        if (isMounted) {
          currentLanguage = nextSystemLanguage;
          setLanguageState(nextSystemLanguage);
          setIsLanguageSelected(false);
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsReady(true);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  async function setLanguage(nextLanguage: LanguageCode) {
    currentLanguage = nextLanguage;
    setLanguageState(nextLanguage);
    setIsLanguageSelected(true);
    await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, nextLanguage);
  }

  async function setSystemLanguage() {
    const nextSystemLanguage = getDeviceLanguage();
    currentLanguage = nextSystemLanguage;
    setSystemLanguageState(nextSystemLanguage);
    setLanguageState(nextSystemLanguage);
    setIsLanguageSelected(false);
    await AsyncStorage.removeItem(LANGUAGE_STORAGE_KEY);
  }

  const contextValue = useMemo<LanguageContextValue>(() => {
    return {
      language,
      isLanguageSelected,
      locale: language,
      setLanguage,
      setSystemLanguage,
      systemLanguage,
      t: (section, key) => getTranslatedValue(language, section, key),
    };
  }, [isLanguageSelected, language, systemLanguage]);

  if (!isReady) {
    return null;
  }

  return <LanguageContext.Provider value={contextValue}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error('useLanguage must be used inside LanguageProvider');
  }

  return context;
}

export function translate<TSection extends TranslationSection>(
  section: TSection,
  key: TranslationKey<TSection>,
) {
  return getTranslatedValue(currentLanguage, section, key);
}
