import storage from "@/lib/store";
import { getTranslation } from ".";

type LanguageSettings = { lang: "ar" | "en" };

export const setLanguageSettings = async (
  settings: LanguageSettings | null,
) => {
  if (settings) {
    return storage.setItem("language", JSON.stringify(settings));
  } else {
    return storage.deleteItem("language");
  }
};

export const getLanguageSettings = (): LanguageSettings | null => {
  const value = storage.getItem("language");
  return value && JSON.parse(value);
};

export const languages = {
  en: { name: "english", isRTL: false },
  ar: { name: "العربية", isRTL: true },
} as const;

export const translations = () => {
  const settings = getLanguageSettings();
  const translations = getTranslation(settings?.lang ?? "en");

  return translations;
};
