import { db, getLiteUsers, userSettings } from "@aleria/db";
import { client } from "@aleria/jobs/src/trigger";
import { cronTrigger } from "@trigger.dev/sdk";
import { eq } from "drizzle-orm";

export const resetUsersLimits = client.defineJob({
  id: "reset-users-limits",
  name: "reset users messages limit every 3 hours",
  version: "0.1.0",
  trigger: cronTrigger({
    cron: "0 */3 * * *",
  }),
  run: async (payload, io) => {
    const userIds = await getLiteUsers();
    await io.logger.debug("resetting limits for users: ", { userIds });
    await io.runTask(`scheduled reset of limits for messages`, async () => {
      userIds.map(async ({ id }) => {
        if (id) {
          await db
            .update(userSettings)
            .set({ messagesUsed: 0 })
            .where(eq(userSettings.userId, id));
        }
      });
    });
  },
});
