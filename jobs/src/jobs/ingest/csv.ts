import { clickhouse } from "@/src/clickhouse";
import { generateCompletion } from "@/src/jobs/ingest/summarize";
import { sendEvent } from "@/src/lib/event";
import { extractTableSchema, getCsvExample } from "@/src/lib/getCsvExample";
import { bufferToStream } from "@/src/lib/utils";
import { getObjectByName } from "@/src/minio";
import { client } from "@/trigger";
import { db, docs } from "@aleria/db";
import { invokeTrigger } from "@trigger.dev/sdk";
import { eq } from "drizzle-orm";
import z from "zod";

export const insertCsvJob = client.defineJob({
  id: "insert-csv",
  name: "insert csv file",
  version: "0.1.5",
  trigger: invokeTrigger({
    schema: z.object({
      filePath: z.string(),
      fileName: z.string(),
      parentId: z.string(),
      id: z.string(),
      userId: z.string(),
    }),
  }),
  run: async (payload, io) => {
    const { filePath, fileName, id, userId } = payload;
    const tableName = fileName + "_" + id;

    const buffer = await getObjectByName({
      bucket: "docs",
      objectName: filePath,
    });

    const fileStream = bufferToStream(buffer);

    const csvExample = await getCsvExample(fileStream);

    const messages = [
      {
        role: "system",
        content:
          "YOU ARE GIVEN CSV EXAMPLE WITH HEADERS, YOU ONLY OUTPUT SQL CREATION SCRIPT FOR CLICKHOUSE BASED ON PROVIDED CSV EXAMPLE, ONLY USE String Date Float64, DO NOT USE Int32, ALWAYS CREATE ONE TABLE ONLY",
      },
      {
        role: "user",
        content:
          "ONLY USE String Date Float64 CLICKHOUSE DATATYPES" +
          JSON.stringify(csvExample),
      },
    ];

    const tableSchema = await io.runTask(`generate sql by llm`, async () => {
      return await generateCompletion(messages);
    });

    const fields = await io.runTask(`extract table schema`, async () => {
      return extractTableSchema(tableSchema);
    });

    await io.runTask(`create table in clickhouse`, async () => {
      const createTableSql = `CREATE TABLE IF NOT EXISTS ${tableName} (${fields}) ENGINE = Memory;`;
      await clickhouse.query({ query: createTableSql });
    });

    await io.runTask(`insert data in clickhouse`, async () => {
      await clickhouse.insert({
        table: tableName,
        values: fileStream,
        format: "CSVWithNames",
        clickhouse_settings: {
          input_format_allow_errors_num: "99999999999999",
        },
      });
    });

    await io.runTask(`update in database info of ${fileName}`, async () => {
      const schema = await clickhouse.query({
        query: `SHOW CREATE TABLE ${tableName}`,
      });

      const summary = ((await schema.json()).data as any[])[0].statement;

      await clickhouse.close();

      return await db
        .update(docs)
        .set({
          id: payload.id,
          name: fileName,
          rawData: "",
          summary,
          kind: "file",
          filePath,
        })
        .where(eq(docs.id, id))
        .returning({ id: docs.id, description: docs.name });
    });
    await io.runTask(`sending event ${fileName} processed`, async () => {
      await sendEvent(
        {
          event: "dataroom:summarized",
          user_id: userId,
          payload: {
            user_id: userId,
            doc_id: id,
          },
        },
        "user",
      );
    });
  },
});
