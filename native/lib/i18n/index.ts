import en from "./dictionaries/en.json";

const translations = {
  en,
} as const;

export const getTranslation = (lang: string) => {
  return translations["en"];
};

export type Translations = Awaited<ReturnType<typeof getTranslation>>;

export type UserLanguage = keyof typeof translations;
