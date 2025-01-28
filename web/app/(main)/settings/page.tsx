import PasswordSettings from "@/app/(main)/settings/password";
import { translations } from "@/i18n/settings";

export default async function Settings() {
  const t = await translations();
  return (
    <main className="flex flex-1 flex-col px-4 md:container">
      <PasswordSettings />
    </main>
  );
}
