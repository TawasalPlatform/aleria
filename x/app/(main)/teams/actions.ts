"use server";

import { getMe } from "@/app/actions";
import {
  createTeam,
  db,
  deleteMember,
  getUserTeams,
  renameTeam,
  userSettings,
} from "@aleria/db";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function revalidateTeams() {
  await revalidatePath("/me/teams");
}

export async function setTeam(teamId: string) {
  const user = await getMe();
  await db
    .update(userSettings)
    .set({ selectedTeamId: teamId })
    .where(eq(userSettings.id, user.id));

  await revalidatePath("/", "layout");
}

export async function getTeamsList(userId: string) {
  try {
    return await getUserTeams(userId);
  } catch (err) {
    console.log("error getting teams list: ", { err });
  }
}

export async function createNewTeam(userId: string, name: string) {
  try {
    const team = await createTeam(userId, name);

    await revalidateTeams();

    return team;
  } catch (err) {
    console.log("error getting teams list: ", { err });
  }
}

export async function editTeamName(teamId: string, name: string) {
  try {
    await renameTeam(teamId, name);

    revalidateTeams();
  } catch (err) {
    console.log("error saving new folder name: ", { err });
  }
}

export async function deleteFromTeam(teamId: string, userId: string) {
  try {
    await deleteMember(teamId, userId);

    revalidateTeams();
  } catch (err) {
    console.log("error deleting team member: ", { err });
  }
}
