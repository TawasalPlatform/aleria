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
  name: "refresh all tables under user email",
  version: "0.0.10",
  trigger: ch.onRequest(),
  run: async (request, io) => {
    const payload = await request.json();

    await io.logger.debug("payload", payload);

    const user = await io.runTask(
      `get all connections of ${payload.email}`,
      () =>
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
      throw new Error(`user with email ${payload.email} was not found`);
    }

    await Promise.all(
      user.docs.map(async (connectionDoc) => {
        const { summary: databaseURL } = connectionDoc;

        if (!databaseURL) {
          throw new Error(`database connection url is empty`);
        }

        const database = new URL(databaseURL!).pathname.substring(1);

        const clickhouse = createClient({ url: databaseURL });

        const tables = await io.runTask(
          `get from clickhouse all tables of database ${databaseURL}`,
          async () => {
            return (
              await (await clickhouse.query({ query: "show tables" })).json()
            ).data.map((t) => (t as any).name as string);
          },
        );

        await Promise.all(
          tables.map(async (table) => {
            const definition = await io.runTask(
              `fetch ddl of ${database}.${table}`,
              async () => {
                const schema = await clickhouse.query({
                  query: `SHOW CREATE TABLE ${database}.${table}`,
                });
                return ((await schema.json()).data as any[])[0].statement;
              },
            );

            const existingDoc = await io.runTask(
              `check table in docs ${database}.${table}`,
              () =>
                db.query.docs.findFirst({
                  where: and(
                    eq(docs.name, table),
                    eq(docs.kind, "sqltable"),
                    eq(docs.userId, user.id),
                    eq(docs.parentDocId, connectionDoc.id),
                  ),
                }),
            );

            if (existingDoc) {
              await io.runTask(`update ddl of ${database}.${table}`, () =>
                db
                  .update(docs)
                  .set({
                    summary: definition,
                  })
                  .where(eq(docs.id, existingDoc.id))
                  .returning(),
              );
            } else {
              await io.runTask(`insert ddl of ${database}.${table}`, () =>
                db
                  .insert(docs)
                  .values({
                    id: nanoid(),
                    summary: definition,
                    name: table,
                    filePath: `${user.id}/${table}`,
                    kind: "sqltable" as const,
                    userId: user.id,
                    parentDocId: connectionDoc.id,
                  })
                  .returning(),
              );
            }
          }),
        );
      }),
    );
  },
});
