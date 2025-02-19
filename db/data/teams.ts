import { and, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import {
  db,
  deleteAccount,
  subscriptions,
  teams,
  users,
  userSettings,
  usersToRoles,
  usersToTeams,
  type ExtendedTeam,
} from "..";

export async function getUserTeams(
  userId: string,
): Promise<ExtendedTeam[] | undefined> {
  try {
    const userTeams = (
      await db
        .select({
          team: teams,
          sub: subscriptions,
        })
        .from(usersToTeams)
        .where(eq(usersToTeams.userId, userId))
        .innerJoin(teams, eq(usersToTeams.teamId, teams.id))
        .innerJoin(subscriptions, eq(usersToTeams.teamId, subscriptions.teamId))
    ).map(({ team, sub }) => ({ ...team, sub }));

    return await Promise.all(
      userTeams.map(async (team) => {
        const members = (
          await db
            .select({
              members: users,
            })
            .from(usersToTeams)
            .where(eq(usersToTeams.teamId, team.id))
            .innerJoin(users, eq(usersToTeams.userId, users.id))
        ).map(({ members }) => members);

        return {
          ...team,
          members,
        };
      }),
    );
  } catch (err) {
    console.log("error getting user's teams: ", { err });
  }
}

export async function getTeamBySub(
  subscriptionId: string,
): Promise<ExtendedTeam | undefined> {
  try {
    const [team] = await db
      .select()
      .from(teams)
      .where(eq(teams.subscriptionsId, subscriptionId));

    if (!team) {
      return;
    }

    const members = (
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
      members,
    };
  } catch (err) {
    console.log("error getting team", { err });
  }
}

export async function createTeam(
  userId: string,
  name: string,
  subscriptionsId?: string,
) {
  try {
    const id = nanoid(7);

    const [team] = await db
      .insert(teams)
      .values({
        id,
        name,
        ownerId: userId,
        subscriptionsId,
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

export async function deleteMember(teamId: string, userId: string) {
  try {
    await db
      .delete(usersToTeams)
      .where(
        and(eq(usersToTeams.userId, userId), eq(usersToTeams.teamId, teamId)),
      );
    await deleteAccount(userId);
  } catch (err) {
    console.log("error deleting team member: ", { err });
  }
}

export async function initTeamUser(userId: string, teamId?: string) {
  await db
    .insert(userSettings)
    .values({
      userId: userId,
    })
    .onConflictDoNothing();

  await db
    .insert(usersToRoles)
    .values([
      {
        userId: userId,
        role: "whitelisted",
      },
      {
        userId: userId,
        role: "etisalat",
      },
    ])
    .onConflictDoNothing();

  if (teamId) {
    await db
      .insert(usersToTeams)
      .values({
        teamId: teamId,
        userId: userId,
        role: "member" as const,
        active: true,
      })
      .onConflictDoUpdate({
        target: [usersToTeams.userId, usersToTeams.teamId],
        set: {
          active: true,
        },
      });
  }
}

export async function getAvailableSlots(subscriptionId: string) {
  const team = await getTeamBySub(subscriptionId);
  const [sub] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.id, subscriptionId));

  return team?.members && sub.quantity - team.members.length;
}

export async function getTeamMembers(teamId?: string) {
  if (teamId) {
    const members = (
      await db
        .select()
        .from(usersToTeams)
        .where(eq(usersToTeams.teamId, teamId))
    ).map(({ userId }) => userId);
    return members;
  }
}

export async function getTeamById(teamId: string) {
  const team = await db.query.teams.findFirst({
    where: eq(teams.id, teamId),
    with: { users: { with: { user: { columns: { password: false } } } } },
  });

  return {
    ...team,
    users: team?.users.map(({ user, active, role }) => ({
      ...user,
      active,
      role,
    })),
  };
}
