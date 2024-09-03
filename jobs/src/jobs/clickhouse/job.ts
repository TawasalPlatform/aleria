import { db, docs, nanoid, users } from "@aleria/db";
import { client } from "@aleria/jobs/src/trigger";
import { createClient } from "@clickhouse/client";
import { and, eq } from "drizzle-orm";

const ch = client.defineHttpEndpoint({
  id: "clickhouse-refresh-webhook",
  source: "clickhouse",
  icon: "database",
  respondWith: {
    filter: {
      method: ["POST"],
      body: {
        email: [{ $exists: true, $includes: "@" }],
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
  version: "0.0.8",
  trigger: ch.onRequest(),
  run: async (request, io) => {
    const payload = await request.json();

    const user = await io.runTask("searching user and connections", () =>
      db.query.users.findFirst({
        where: eq(users.email, payload.email),
        with: {
          docs: {
            where: eq(docs.kind, "sqlconnection"),
          },
        },
      }),
    );

    if (!user) {
      throw new Error(`User with email ${payload.email} was not found`);
    }

    await Promise.all(
      user.docs.map(async (connectionDoc) => {
        const databaseURL = connectionDoc?.summary;
        if (!databaseURL) {
          throw new Error(`Database connection url is empty`);
        }

        const database = new URL(databaseURL!).pathname.substring(1);

        const clickhouse = createClient({ url: databaseURL });

        const tables = await io.runTask(
          `fetching all tables from database ${databaseURL}`,
          async () => {
            return (
              await (await clickhouse.query({ query: "show tables" })).json()
            ).data.map((t) => (t as any).name as string);
          },
        );

        await Promise.all(
          tables.map(async (table) => {
            const definition = await io.runTask(
              `fetching ddl of ${database}.${table}`,
              async () => {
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
              parentDocId: connectionDoc.id,
            };

            await io.logger.debug(`DDL of table ${database}.${table}`, {
              definition,
              insertTable,
            });

            await io.runTask(`removing old ddl of ${database}.${table}`, () =>
              db
                .delete(docs)
                .where(
                  and(
                    eq(docs.name, table),
                    eq(docs.kind, "sqltable"),
                    eq(docs.userId, user.id),
                    eq(docs.parentDocId, connectionDoc.id),
                  ),
                )
                .returning(),
            );

            await io.runTask(`updating ddl of ${database}.${table}`, () =>
              db
                .insert(docs)
                .values(insertTable)
                .returning()
                .onConflictDoNothing(),
            );
          }),
        );
      }),
    );
  },
});
