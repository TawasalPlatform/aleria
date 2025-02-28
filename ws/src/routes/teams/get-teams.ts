import { db, teams as teamsSchema, usersToTeams } from "@aleria/db";
import { eq, inArray } from "drizzle-orm";
import { Hono } from "hono";

export async function getTeamById(teamId: string) {
  const team = await db.query.teams.findFirst({
    where: eq(teamsSchema.id, teamId),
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

export async function getTeams(teamIds: string[]) {
  const teams = await db.query.teams.findMany({
    where: inArray(teamsSchema.id, teamIds),
    with: { users: { with: { user: { columns: { password: false } } } } },
  });

  return teams.map((team) => ({
    ...team,
    users: team?.users.map(({ user, active, role }) => ({
      ...user,
      active,
      role,
    })),
  }));
}

export default new Hono().get(
  "/:id?",

  async (c) => {
    const user = c.var.user;
    const { id } = c.req.param();

    if (id) {
      const team = await getTeamById(id);
      return c.json(team, 200);
    } else {
      const teamIds = await db.query.usersToTeams.findMany({
        where: eq(usersToTeams.userId, user.id),
        columns: { teamId: true },
      });

      if (teamIds.length > 1) {
        const teams = await getTeams(teamIds.map(({ teamId }) => teamId));

        //fixme for now [0], set up for multi-team in collab
        return c.json(teams[0], 200);
      } else {
        return c.json({ message: "team not found" }, 404);
      }
    }
  },
);
