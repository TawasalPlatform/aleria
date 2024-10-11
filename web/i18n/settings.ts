"use server";

import { getMe } from "@/app/actions";
import { db, getUserSettings, userSettings } from "@aleria/db";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getTranslation } from ".";

export const setLanguage = async (lang: string, path: string) => {
  const me = await getMe();
  await db
    .update(userSettings)
    .set({ lang })
    .where(eq(userSettings.userId, me.id));

  revalidatePath(path);
};

export const translations = async () => {
  const user = await getMe();
  const settings = await getUserSettings(user?.id);
  const translations = await getTranslation(settings?.lang ?? "en");

  return translations;
};
