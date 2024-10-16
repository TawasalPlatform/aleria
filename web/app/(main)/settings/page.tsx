import PasswordSettings from "@/app/(main)/settings/password";
import { translations } from "@/i18n/settings";

export default async function Settings() {
  const t = await translations();
  return (
    <main className="px-4 pt-10 md:container">
      <h3 className="mb-8 text-4xl font-semibold">{t.settings.title}</h3>
      <PasswordSettings />
    </main>
  );
}
