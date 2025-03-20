import { datalake, db } from "@aleria/db";
import { client } from "@aleria/jobs/src/trigger";
import { cronTrigger } from "@trigger.dev/sdk";
import postgres from "postgres";

export const subscriptionsTransfer = client.defineJob({
  id: "subscriptions-transfer",
  name: "transfering subscriptions from db to datalake",
  version: "0.0.3",
  enabled: process.env.PUBLIC_URL === "https://aleria.com",
  trigger: cronTrigger({
    // every minute
    cron: "* * * * *",
  }),
  run: async (payload, io) => {
    const subscriptions = await io.runTask(
      `fetching subscriptions`,
      async () => await db.query.subscriptions.findMany(),
    );

    await io.runTask(
      "creating subscriptions replica database",
      async () =>
        await datalake.sql`
        DO $$ 
          BEGIN
          IF NOT EXISTS (SELECT FROM pg_database WHERE datname = 'subscriptions_replica') THEN
              CREATE DATABASE subscriptions_replica;
          END IF;
        END $$;
      `,
    );

    const sql = postgres(
      datalake.getPublicConnectionString(
        process.env.DATALAKE_DB_USER!,
        process.env.DATALAKE_DB_PASS!,
        "subscriptions_replica",
      ),
    );

    await io.runTask(
      "creating subscriptions table",
      async () =>
        await sql`CREATE TABLE IF NOT EXISTS subscriptions (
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
        )
      `,
    );

    await io.runTask(
      "deleting subscriptions from datalake",
      async () => await sql`DELETE FROM subscriptions`,
    );

    await io.runTask(
      "inserting subscriptions to datalake",
      async () =>
        await sql`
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
