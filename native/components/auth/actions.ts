import { api } from "@/lib/hono-client";
import { Plan, UserSettings } from "@aleria/db";

export async function getUserSettings() {
  const res = await api().users.settings.$get();
  const data = await res.json();
  return data.settings;
}

export async function getUserPlan() {
  const res = await api().users.plan.$get();
  const data = await res.json();
  return data.subscription;
}

export async function getUserSubscription() {
  const res = await api().users.subscription.$get();
  const data = await res.json();
  return data;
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

export async function requestUpgrade({
  owner,
  plan,
  feature,
}: {
  owner?: string;
  plan: Plan;
  feature: string;
}) {
  await api().teams["request-upgrade"].$post({
    json: { owner, plan, feature },
  });
}
