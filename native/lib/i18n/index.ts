import ar from "./dictionaries/ar.json";
import en from "./dictionaries/en.json";

const translations = {
  en,
  ar,
} as const;

export const getTranslation = (lang: UserLanguage) => {
  return translations[lang];
};

export type Translations = ReturnType<typeof getTranslation>;

export type UserLanguage = keyof typeof translations;
