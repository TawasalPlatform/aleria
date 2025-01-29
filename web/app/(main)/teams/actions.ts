"use server";

import { createTeam, deleteMember, getUserTeams } from "@aleria/db";
import { revalidatePath } from "next/cache";

export async function revalidateTeams() {
  await revalidatePath("/me/teams");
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

export async function deleteFromTeam(teamId: string, userId: string) {
  try {
    await deleteMember(teamId, userId);

    revalidateTeams();
  } catch (err) {
    console.log("error deleting team member: ", { err });
  }
}
