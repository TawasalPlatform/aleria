import { db, getLiteUsers, getProUsers, userSettings } from "@aleria/db";
import { client } from "@aleria/jobs/src/trigger";
import { cronTrigger } from "@trigger.dev/sdk";
import { eq } from "drizzle-orm";

export const resetLiteLimits = client.defineJob({
  id: "reset-lite-limits",
  name: "reset lite users messages limit every 3 hours",
  version: "0.1.0",
  trigger: cronTrigger({
    cron: "0 */3 * * *",
  }),
  run: async (payload, io) => {
    const userIds = await getLiteUsers();
    await io.logger.debug("resetting limits for users: ", { userIds });

    await io.runTask(`scheduled reset of limits for messages`, async () => {
      const updated = await Promise.all(
        userIds.map(async ({ id }) => {
          if (id) {
            return await db
              .update(userSettings)
              .set({ messagesUsed: 0 })
              .where(eq(userSettings.userId, id))
              .returning();
          }
        }),
      );
      return updated as any;
    });
  },
});

export const resetProLimits = client.defineJob({
  id: "reset-pro-limits",
  name: "reset pro users messages limit every hour",
  version: "0.1.0",
  trigger: cronTrigger({
    cron: "0 */1 * * *",
  }),
  run: async (payload, io) => {
    const userIds = await getProUsers();
    await io.logger.debug("resetting limits for users: ", { userIds });

    await io.runTask(`scheduled reset of limits for messages`, async () => {
      const updated = await Promise.all(
        userIds.map(async ({ id }) => {
          if (id) {
            return await db
              .update(userSettings)
              .set({ messagesUsed: 0 })
              .where(eq(userSettings.userId, id))
              .returning();
          }
        }),
      );
      return updated as any;
    });
  },
});
