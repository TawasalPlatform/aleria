"use server";

import { api } from "@/api-client";
import { Plan } from "@aleria/db";
import { revalidatePath } from "next/cache";

export async function createNewTeam(name: string) {
  const res = await api().teams.create.$post({
    json: { name },
  });
  const data = await res.json();
  return data.team;
}

export async function deleteFromTeam(teamId: string, userId: string) {
  await api().teams.member.$delete({
    json: { teamId, userId },
  });
  revalidatePath("/me/teams");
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
