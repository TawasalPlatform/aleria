"use server";

import * as SecureStore from "expo-secure-store";
import { getTranslation } from ".";

type LanguageSettings = { lang: "ar" | "en" };

export const setLanguageSettings = async (
  settings: LanguageSettings | null,
) => {
  if (settings) {
    return SecureStore.setItemAsync("language", JSON.stringify(settings));
  } else {
    return SecureStore.deleteItemAsync("language");
  }
};

export const getLanguageSettings = (): LanguageSettings | null => {
  const value = SecureStore.getItem("language");
  return value && JSON.parse(value);
};

export const languages = {
  en: { name: "English", isRTL: false },
  ar: { name: "العربية", isRTL: true },
} as const;

export const translations = () => {
  const settings = getLanguageSettings();
  const translations = getTranslation(settings?.lang ?? "en");

  return translations;
};
