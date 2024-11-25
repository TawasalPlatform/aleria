import { api } from "@/lib/hono-client";
import { UserSettings } from "@aleria/db";

export async function getUserSettings() {
  const res = await api().users.settings.$get();
  const data = await res.json();
  return data.settings;
}

export async function updateUserSettings(settings: Partial<UserSettings>) {
  const res = await api().users.update.$put({
    json: { settings },
  });

  const data = await res.json();
  return data.settings;
}
