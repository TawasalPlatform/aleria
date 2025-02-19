import {
  db,
  docs,
  getDocById,
  getUserById,
  messages,
  nanoid,
  report,
  sanitizeForPostgres,
} from "@aleria/db";
import { sendEvent } from "@aleria/db/send-ws-event";
import { client } from "@aleria/jobs/src/trigger";
import { getObjectStream } from "@aleria/upload/src/minio";
import * as csv from "@fast-csv/parse";
import { invokeTrigger } from "@trigger.dev/sdk";
import { and, count, sql as drizzleSql, eq, like } from "drizzle-orm";
import path from "path";

import postgres from "postgres";
import z from "zod";
import { sendPushToUser } from "./push";

const insertCsvRows = client.defineJob({
  id: "insert-csv-rows-to-datalake",
  name: "insert-csv-rows-to-datalake",
  version: "1.0.0",
  trigger: invokeTrigger({
    schema: z.object({
      tableName: z.string(),
      connection: z.string(),
      docLink: z.string(),
      skipRows: z.number(),
      maxRows: z.number(),
      header: z.boolean(),
      delimiter: z.string(),
    }),
  }),
  run: async (payload, io) => {
    const {
      tableName,
      connection,
      docLink,
      header,
      skipRows,
      maxRows,
      delimiter,
    } = payload;

    const sql = postgres(connection, {
      prepare: false,
    });

    let data = [] as any[];

    await io.runTask(`parse csv with defined settings`, async () => {
      const csvStream = await getObjectStream({
        bucket: "docs",
        objectName: docLink,
      });

      csv
        .parseStream(csvStream, {
          headers: header,
          delimiter,
          maxRows,
          skipRows,
        })
        .on("error", (error) => {
          throw Error(error.message);
        })
        .on("data", (row) => data.push(row));
    });

    await io.runTask(
      `insert into datalake`,
      () => sql`insert into ${sql.unsafe(tableName)} ${sql(data)}`,
    );
  },
});

async function getRowCount(
  docLink: string | null = "",
  header: boolean,
  delimiter: string,
): Promise<number> {
  return new Promise((resolve, reject) => {
    getObjectStream({
      bucket: "docs",
      objectName: docLink!,
    })
      .then((csvStream) => {
        csv
          .parseStream(csvStream, {
            headers: header,
            delimiter,
          })
          .on("data", () => null)
          .on("error", reject)
          .on("end", (rowCount: number) => resolve(rowCount));
      })
      .catch(reject);
  });
}

function getConnectionString(tableId: string) {
  if (
    process.env.DATALAKE_DB_HOST &&
    process.env.DATALAKE_DB_PORT &&
    process.env.DATALAKE_DB_NAME
  ) {
    return `postgresql://${process.env.DATALAKE_DB_USER}:${process.env.DATALAKE_DB_PASS}@${process.env.DATALAKE_DB_HOST}:${process.env.DATALAKE_DB_PORT}/${process.env.DATALAKE_DB_NAME}?search_path=${tableId}`;
  } else {
    throw Error("no datalake envs");
  }
}

export const convertCsvToTable = client.defineJob({
  id: "convert-csv-to-table",
  name: "convert-csv-to-table",
  version: "1.0.0",
  trigger: invokeTrigger({
    schema: z.object({
      userId: z.string(),
      header: z.boolean(),
      tableName: z.string(),
      tableId: z.string(),
      docId: z.string(),
      columns: z.string(),
      delimiter: z.string(),
    }),
  }),
  onFailure: async (run) => {
    const { userId, docId, tableName } = run.invocation.payload;
    const { organization, project, job } = run;
    const error = run.error.message;

    await sendEvent({
      event: "csv_error",
      payload: { userId, docId, tableName, error },
      userId,
    });
    const user = await getUserById(userId);
    const link = `${process.env.NEXT_PUBLIC_TRIGGER_API_URL}/orgs/${organization.slug}/projects/${project.slug}/jobs/${job.id}/runs/${run.id}`;

    await report(
      `convert csv to table failed on table \`${tableName}\` of user ${user?.email} \n link: ${link} \n error: ${error}`,
    );
  },
  run: async (payload, io) => {
    const { header, tableName, userId, docId, columns, delimiter, tableId } =
      payload;
    const doc = await getDocById(docId);

    const connection = getConnectionString(tableId);
    const sql = postgres(connection, {
      prepare: false,
    });

    await io.runTask(
      `create schema ${tableId}`,
      () => sql`CREATE SCHEMA IF NOT EXISTS ${sql.unsafe(tableId)}`,
    );

    const numberOfRows = await io.runTask(
      `parse csv with defined settings`,
      async () => {
        const rowsCount = await getRowCount(doc?.link, header, delimiter);

        return rowsCount;
      },
    );

    const sanitzedTableName = await io.runTask(`sanitzedTableName`, async () =>
      sanitizeForPostgres(tableName),
    );

    const dbUserName = await io.runTask(`datalake userName`, async () =>
      sanitizeForPostgres(userId),
    );

    const columnsWithTypes = await io.runTask(`columns with types`, async () =>
      JSON.parse(columns),
    );

    const formattedColumns = await io.runTask(`formattedColumns`, async () =>
      Object.entries(columnsWithTypes)
        .map(([column, type]: any) => `"${column}" ${type.toUpperCase()}`)
        .join(", "),
    );

    // sql`` dont work with create table, that's why unsafe
    await io.runTask(
      `create table in datalake`,
      () =>
        sql`CREATE TABLE IF NOT EXISTS ${sql.unsafe(sanitzedTableName)} (${sql.unsafe(formattedColumns)})`,
    );

    await io.runTask(
      `upsert db user in datalake`,
      () =>
        sql`
      DO
      $$
      BEGIN
          IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = \'${sql.unsafe(dbUserName)}\') THEN
              CREATE USER \"${sql.unsafe(dbUserName)}\" WITH PASSWORD \'${sql.unsafe(dbUserName)}\';
          END IF;
      END
      $$;
      `,
    );

    await io.runTask(
      `grant schema in datalake`,
      () =>
        sql`
      GRANT USAGE ON SCHEMA ${sql.unsafe(tableId)} TO \"${sql.unsafe(dbUserName)}\";
      `,
    );

    await io.runTask(
      `grant table in datalake`,
      () =>
        sql`
      GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA ${sql.unsafe(tableId)} TO \"${sql.unsafe(dbUserName)}\";
      `,
    );

    const magicNumberOfAvailablePostgresParams = 65534;

    const numberOfColumns = await io.runTask(
      `numbers of columns`,
      async () => Object.keys(columnsWithTypes).length,
    );

    const numberOfMaximumRows = await io.runTask(
      `how much rows can be inserted`,
      async () =>
        Math.ceil(magicNumberOfAvailablePostgresParams / numberOfColumns / 2),
    );

    const rowsChunks = await io.runTask(
      `slices of per ${numberOfMaximumRows} rows of ${numberOfRows}`,
      async () =>
        Array.from(
          { length: Math.ceil(numberOfRows / numberOfMaximumRows) },
          (_, i) => i,
        ),
    );

    for (const chunkId of rowsChunks) {
      const run = await insertCsvRows.invokeAndWaitForCompletion(
        `insert into datalake #${chunkId} batch`,
        {
          tableName: sanitzedTableName,
          connection,
          docLink: doc?.link!,
          skipRows: numberOfMaximumRows * chunkId,
          maxRows: numberOfMaximumRows,
          header,
          delimiter,
        },
      );

      if (!run.ok) throw Error(`${run.job.id} ${run.id}: ${run.error.message}`);
    }

    // insert table in db
    await io.runTask(`insert doc of ${sanitzedTableName}`, async () => {
      let docPath = `${path.dirname(doc?.filePath!)}/${sanitzedTableName}`;

      const [{ docCount }] = await db
        .select({ docCount: count() })
        .from(docs)
        .where(eq(docs.filePath, docPath));

      if (docCount > 0) {
        docPath += nanoid(6);
      }

      return await db.insert(docs).values({
        id: tableId,
        name: `${sanitzedTableName}`,
        filePath: docPath,
        kind: "sqltable" as const,
        userId: userId,
      });
    });

    await io.runTask(`change messages role to csv_converted`, async () => {
      return await db
        .update(messages)
        .set({ role: "csv_converted", timestamp: drizzleSql`now()` })
        .where(
          and(
            eq(messages.role, "csv_uploaded"),
            like(messages.content, `%${docId}%`),
          ),
        );
    });

    await io.runTask(`archive original csv`, async () => {
      return await db
        .update(docs)
        .set({ archived: true })
        .where(eq(docs.id, docId))
        .returning();
    });

    await io.runTask(`send event`, async () => {
      await sendEvent({
        event: "csv_converted",
        payload: { userId, fileName: sanitzedTableName, docId },
        userId,
      });
    });

    await sendPushToUser.invokeAndWaitForCompletion("send push", {
      userId,
      message: `csv ${sanitzedTableName} has been transformed to table`,
    });
  },
});
