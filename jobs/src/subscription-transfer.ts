import { datalake, db } from "@aleria/db";
import { client } from "@aleria/jobs/src/trigger";
import { cronTrigger } from "@trigger.dev/sdk";

export const subscriptionsTransfer = client.defineJob({
  id: "subscriptions-transfer",
  name: "transfering subscriptions from db to datalake",
  version: "0.0.1",
  trigger: cronTrigger({
    // every hour
    cron: "0 * * * *",
  }),
  run: async (payload, io) => {
    const subscriptions = await io.runTask(
      `fetching subscriptions`,
      async () => await db.query.subscriptions.findMany(),
    );

    await io.runTask(
      "creating subscriptions schema",
      async () =>
        await datalake.createTable(
          "subscriptions",
          `
            id TEXT,
            "planId" TEXT,
            quantity integer,
            "teamId" TEXT,
            suspended TEXT,
            canceled TEXT,
            "cancelReason" TEXT,
            source TEXT,
            "upgradeRequested" bool,
            "emailsSentCount" integer,
            "emailBounced" bool,
            "createdAt" timestamp,
            "updatedAt" timestamp
          `,
        ),
    );

    await io.runTask(
      "deleting subscriptions from datalake",
      async () => await datalake.sql`DELETE FROM subscriptions`,
    );

    await io.runTask(
      "inserting subscriptions to datalake",
      async () =>
        await datalake.sql`
          INSERT INTO subscriptions
          ${datalake.sql(
            subscriptions,
            "id",
            "planId",
            "quantity",
            "teamId",
            "suspended",
            "canceled",
            "cancelReason",
            "source",
            "upgradeRequested",
            "emailsSentCount",
            "emailBounced",
            "createdAt",
            "updatedAt",
          )}
    `,
    );
  },
});
