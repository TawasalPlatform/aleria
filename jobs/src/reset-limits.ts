import { db, getUserById, getUserPlan, report, userSettings } from "@aleria/db";
import { sendEvent } from "@aleria/db/send-ws-event";
import { client } from "@aleria/jobs/src/trigger";
import { invokeTrigger } from "@trigger.dev/sdk";
import { eq } from "drizzle-orm";
import { z } from "zod";

export const resetMessagesLimit = client.defineJob({
  id: "reset-messages-limit",
  name: "reset messages limit of user",
  version: "0.0.1",
  trigger: invokeTrigger({
    schema: z.object({
      userId: z.string(),
    }),
  }),
  onFailure: async (run) => {
    const { userId } = run.invocation.payload;
    const error = run.error.message;

    const subscription = await getUserPlan(userId);
    const user = await getUserById(userId);

    await report(
      `❓ error resetting limits for user \`${user?.email}\` with plan ${subscription} \n ${error} `,
    );
  },
  run: async (payload, io) => {
    const { userId } = payload;
    const subscription = await getUserPlan(userId);
    const delay = subscription === "lite" ? 3 * 60 * 60 : 60 * 60;
    const limitRenewalAt = new Date(Date.now() + delay * 1000).toISOString();

    await db
      .update(userSettings)
      .set({ limitRenewalAt })
      .where(eq(userSettings.userId, userId))
      .returning();

    await io.runTask("send event of limit exceeded", async () => {
      return await sendEvent({
        event: "limit_exceeded",
        payload: { userId },
        userId,
      });
    });

    await io.wait("wait for reset", delay);

    await io.runTask(`reset user's messages limit`, async () => {
      return await db
        .update(userSettings)
        .set({ messagesUsed: 0, limitRenewalAt: null })
        .where(eq(userSettings.userId, userId))
        .returning();
    });

    await io.runTask("send event of limit reset", async () => {
      return await sendEvent({
        event: "limit_reset",
        payload: { userId },
        userId,
      });
    });
  },
});
