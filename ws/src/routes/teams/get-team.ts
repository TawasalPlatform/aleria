import { db, teams, usersToTeams } from "@aleria/db";
import { eq } from "drizzle-orm";
import { Hono } from "hono";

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

export default new Hono().get(
  "/:id?",

  async (c) => {
    const user = c.var.user;
    const { id } = c.req.param();

    if (id) {
      const team = await getTeamById(id);
      return c.json(team, 200);
    } else {
      const [{ teamId } = {}] = await db.query.usersToTeams.findMany({
        where: eq(usersToTeams.userId, user.id),
      });

      if (teamId) {
        const team = await getTeamById(teamId);
        return c.json(team, 200);
      } else {
        return c.json({ message: "team not found" }, 404);
      }
    }
  },
);
