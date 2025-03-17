import "server-only";

const translations = {
  en: () => import("./dictionaries/en.json").then((module) => module.default),
  ar: () => import("./dictionaries/ar.json").then((module) => module.default),
};

export const getTranslation = async (lang: string) => {
  if (lang in translations) {
    return translations[lang as keyof typeof translations]();
  }
  return translations["en"]();
};

export type Translations = Awaited<ReturnType<typeof getTranslation>>;

export type UserLanguage = keyof typeof translations;
