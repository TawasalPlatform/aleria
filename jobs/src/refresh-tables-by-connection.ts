import { db, docs, getDocById, nanoid, report } from "@aleria/db";
import { sendEvent } from "@aleria/db/send-ws-event";
import { client } from "@aleria/jobs/src/trigger";
import { invokeTrigger } from "@trigger.dev/sdk";
import { and, eq } from "drizzle-orm";
import postgres from "postgres";
import { z } from "zod";

export const datalakeRefreshConnection = client.defineJob({
  id: "datalake-refresh-connection",
  name: "refresh all tables on specificed database connection",
  version: "4.0.0",
  trigger: invokeTrigger({
    schema: z.object({
      docId: z.string(),
    }),
  }),
  onFailure: async (run) => {
    const { organization, project, job } = run;
    const { docId } = run.invocation.payload;
    const error = run.error.message;

    const doc = await getDocById(docId);
    const jobLink = `${process.env.NEXT_PUBLIC_TRIGGER_API_URL}/orgs/${organization.slug}/projects/${project.slug}/jobs/${job.id}/runs/${run.id}`;

    await report(
      `❓ database ${doc?.name} connections refresh failed \n error: \`${error}\`\n\n[job link](${jobLink})`,
    );
  },
  run: async (payload, io) => {
    const connectionDoc = await getDocById(payload.docId);

    const databaseURL = connectionDoc?.summary;
    const userId = connectionDoc?.userId;

    if (!connectionDoc) {
      io.logger.error(`Connection ${payload.docId} not found`);
      return;
    }

    if (!databaseURL) {
      throw new Error(`database connection url is empty`);
    }

    const database = new URL(databaseURL!).pathname.substring(1);

    const pgClient = postgres(
      `postgresql://${process.env.DATALAKE_DB_USER}:${process.env.DATALAKE_DB_PASS}@${process.env.DATALAKE_DB_HOST}:5432/${database}?search_path=public`,
      {
        prepare: false,
      },
    );

    const tables = await io.runTask(
      `get from postgres all tables of database ${database}`,
      async () => {
        const result = await pgClient`
          SELECT table_name
          FROM information_schema.tables
          WHERE table_schema = 'public';
        `;
        return result.map((row) => row.table_name);
      },
    );

    await Promise.all(
      tables.map(async (table) => {
        const definition = await io.runTask(
          `fetch columns of ${database}.${table}`,
          async () => {
            const result = await pgClient`
              SELECT
                column_name,
                data_type,
                character_maximum_length,
                is_nullable,
                column_default,
                udt_name
              FROM
                information_schema.columns
              WHERE
                table_schema = 'public'
                AND table_name = ${table};
            `;
            return result;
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
          await io.runTask(`update columns of ${database}.${table}`, () =>
            db
              .update(docs)
              .set({
                summary: JSON.stringify(definition),
              })
              .where(eq(docs.id, existingDoc.id))
              .returning(),
          );
        } else {
          await io.runTask(`insert columns of ${database}.${table}`, () =>
            db
              .insert(docs)
              .values({
                id: nanoid(),
                summary: JSON.stringify(definition),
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

    await sendEvent({
      event: "revalidate",
      payload: "/dataroom",
      userId: connectionDoc.userId,
    });

    pgClient.end(); // Close the PostgreSQL client connection
  },
});
