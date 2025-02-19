import { db, getTeamById, usersToTeams } from "@aleria/db";
import { eq } from "drizzle-orm";
import { Hono } from "hono";

export default new Hono().get(
  "/:id?",

  async (c) => {
    const user = c.var.user;
    const { id } = c.req.param();

    if (id) {
      const team = await getTeamById(id);
      return c.json(team, 200);
    } else {
      const [{ teamId }] = await db.query.usersToTeams.findMany({
        where: eq(usersToTeams.userId, user.id),
      });

      const team = await getTeamById(teamId);

      return c.json(team, 200);
    }
  },
);
