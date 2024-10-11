"use server";

import { getMe, updateSettings } from "@/app/actions";
import { getUserSettings } from "@aleria/db";
import { revalidatePath } from "next/cache";
import { getTranslation } from ".";

export const setLanguage = async (lang: string, path: string) => {
  await updateSettings({ lang });
  revalidatePath(path);
};

export const translations = async () => {
  const user = await getMe();
  const settings = await getUserSettings(user?.id);
  const translations = await getTranslation(settings?.lang ?? "en");

  return translations;
};
