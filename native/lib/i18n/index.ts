import ar from "./dictionaries/ar.json";
import en from "./dictionaries/en.json";

const translations = {
  en,
  ar,
} as const;

export const getTranslation = (lang: string) => {
  return translations["en"];
};

export type Translations = Awaited<ReturnType<typeof getTranslation>>;

export type UserLanguage = keyof typeof translations;
