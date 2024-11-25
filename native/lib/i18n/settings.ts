"use server";

import { getTranslation } from ".";

// export const setLanguage = async (lang: string, path: string) => {
//   await updateSettings({ lang });
//   revalidatePath(path);
// };

export const translations = () => {
  // const user = await getMe();
  // const settings = await getUserSettings(user?.id);
  const translations = getTranslation(
    // settings?.lang ??
    "en",
  );

  return translations;
};
