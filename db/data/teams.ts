import { and, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { db, teams, users, usersToTeams, type ExtendedTeam } from "..";

export async function getUserTeams(
  userId: string,
): Promise<ExtendedTeam[] | undefined> {
  try {
    const result = (
      await db
        .select({
          team: teams,
        })
        .from(usersToTeams)
        .where(eq(usersToTeams.userId, userId))
        .innerJoin(teams, eq(usersToTeams.teamId, teams.id))
    ).map(({ team }) => team);

    return await Promise.all(
      result.map(async (team) => {
        const membersResult = (
          await db
            .select({
              usersList: users,
            })
            .from(usersToTeams)
            .where(eq(usersToTeams.teamId, team.id))
            .innerJoin(users, eq(usersToTeams.userId, users.id))
        ).map(({ usersList }) => usersList);

        return {
          ...team,
          members: membersResult,
        };
      }),
    );
  } catch (err) {
    console.log("error getting user's teams: ", { err });
  }
}

export async function createTeam(userId: string, name: string) {
  try {
    const id = nanoid(7);

    const [team] = await db
      .insert(teams)
      .values({
        id,
        name,
        ownerId: userId,
      })
      .returning();

    await db.insert(usersToTeams).values({
      teamId: id,
      userId,
    });

    return team;
  } catch (err) {
    console.log("error creating new team: ", { err });
  }
}

export async function renameTeam(teamId: string, name: string) {
  try {
    await db.update(teams).set({ name }).where(eq(teams.id, teamId));
  } catch (err) {
    console.log("error editing team name: ", { err });
  }
}

export async function deleteMember(teamId: string, userId: string) {
  try {
    await db
      .delete(usersToTeams)
      .where(
        and(eq(usersToTeams.userId, userId), eq(usersToTeams.teamId, teamId)),
      );
  } catch (err) {
    console.log("error deleting team member: ", { err });
  }
}
