import { db, sessions } from "@aleria/db";
import { client } from "@aleria/jobs/src/trigger";
import { cronTrigger } from "@trigger.dev/sdk";
import { sql } from "drizzle-orm";

export const deleteExpiredSessions = client.defineJob({
  id: "delete-expired-sessions",
  name: "delete expired sessions",
  version: "1.0.0",
  trigger: cronTrigger({
    cron: "0 0 * * *",
  }),
  run: async (payload, io) => {
    await io.runTask(
      `delete expired sessions`,
      async () =>
        await db
          .delete(sessions)
          .where(sql`${sessions.expiresAt} < now()`)
          .returning(),
    );
  },
});
