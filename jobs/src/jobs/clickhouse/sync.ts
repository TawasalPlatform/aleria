import { db, Doc, docs, nanoid } from "@aleria/db";
import { getPrivateConnectionString } from "@aleria/db/clickhouse";
import { createClient } from "@clickhouse/client";
import { IO } from "@trigger.dev/sdk";
import { and, eq } from "drizzle-orm";

export const syncConnection = async (io: IO, connectionDoc: Doc) => {
  const { userId, summary: databaseURL } = connectionDoc;

  if (!databaseURL) {
    throw new Error(`database connection url is empty`);
  }

  const database = new URL(databaseURL!).pathname.substring(1);

  const clickhouse = createClient({
    url: getPrivateConnectionString(databaseURL),
  });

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
              eq(docs.userId, userId!),
              eq(docs.parentDocId, connectionDoc.id),
              eq(docs.archived, false),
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
              filePath: `${connectionDoc.filePath}/${table}`,
              kind: "sqltable" as const,
              userId: userId,
              parentDocId: connectionDoc.id,
            })
            .returning(),
        );
      }
    }),
  );
};
