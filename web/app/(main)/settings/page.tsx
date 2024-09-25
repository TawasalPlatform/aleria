import PasswordSettings from "@/app/(main)/settings/password";

export default function Settings() {
  return (
    <main className="px-4 pt-10 md:container">
      <h3 className="mb-8 text-4xl font-semibold">Settings</h3>
      <PasswordSettings />
    </main>
  );
}
