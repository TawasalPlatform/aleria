import { db, docs, nanoid, users } from "@aleria/db";
import { client } from "@aleria/jobs/src/trigger";
import { createClient } from "@clickhouse/client";
import { and, eq, like } from "drizzle-orm";

const ch = client.defineHttpEndpoint({
  id: "clickhouse-refresh-webhook",
  source: "clickhouse",
  icon: "database",
  respondWith: {
    filter: {
      method: ["POST"],
      body: {
        email: [{ $exists: true, $includes: "@" }],
        table: [{ $exists: true }],
        database: [{ $exists: true }],
      },
    },
    handler: async (req) => {
      return new Response("OK", {
        status: 200,
      });
    },
  },
  verify: async () => {
    return { success: true };
  },
});

export const clickhouseInsertWebhook = client.defineJob({
  id: "clickhouse-refresh-webhook",
  name: "Process updated clichouse table",
  version: "0.0.5",
  trigger: ch.onRequest(),
  run: async (request, io) => {
    const payload = await request.json();
    const { table, database } = payload;

    const user = await io.runTask("searching user", () =>
      db.query.users.findFirst({
        where: eq(users.email, payload.email),
      }),
    );

    if (!user) {
      throw new Error(`User with email ${payload.email} was not found`);
    }

    const connection = await io.runTask("searching for connection", () =>
      db.query.docs.findFirst({
        where: and(
          eq(docs.kind, "sqlconnection"),
          like(docs.summary, `%/${database}?max%`),
        ),
      }),
    );

    const databaseURL = connection?.summary;

    if (!databaseURL) {
      throw new Error(`Database connection url is empty`);
    }

    const definition = await io.runTask(
      `updating db with clickhouse DDL`,
      async () => {
        const clickhouse = createClient({ url: databaseURL });

        const schema = await clickhouse.query({
          query: `SHOW CREATE TABLE ${database}.${table}`,
        });
        return ((await schema.json()).data as any[])[0].statement;
      },
    );

    const insertTable = {
      id: nanoid(7),
      summary: definition,
      name: table,
      filePath: `${user.id}/${table}`,
      kind: "sqltable" as const,
      userId: user.id,
      parentDocId: connection.id,
    };

    await io.logger.debug(`DDL of table ${table}`, {
      definition,
      insertTable,
    });

    const result = await io.runTask("inserting ddl", () =>
      db.insert(docs).values(insertTable).returning().onConflictDoNothing(),
    );

    await io.logger.debug(
      "return value of drizzle insert inside user" + user.email,
      {
        result,
      },
    );

    return result;
  },
});
