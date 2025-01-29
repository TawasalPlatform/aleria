"use server";

import { api } from "@/api-client";
import { UserSettings } from "@aleria/db";

export async function getUserSettings() {
  const res = await api().users.settings.$get();
  const data = await res.json();
  return data.settings;
}

export async function getUserSubscription() {
  const res = await api().users.subscription.$get();
  const data = await res.json();
  return data.subscription;
}

export async function updateUserSettings(settings: Partial<UserSettings>) {
  const res = await api().users.update.$put({
    json: { settings },
  });

  const data = await res.json();
  return data.settings;
}

export async function initUserSettings() {
  const res = await api().users.settings.$post();

  const data = await res.json();
  return data.settings;
}
