import { db, docs } from "@aleria/db";
import { clickhouse } from "@aleria/jobs/src/clickhouse";
import { sendEvent } from "@aleria/jobs/src/lib/event";
import { getCsvExample } from "@aleria/jobs/src/lib/getCsvExample";
import { bufferToStream } from "@aleria/jobs/src/lib/utils";
import { getObjectByName, getObjectUrl } from "@aleria/jobs/src/minio";
import { client } from "@aleria/jobs/src/trigger";
import { generateCompletion } from "@aleria/web/lib/generate-completion";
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
      chatId: z.string().nullable(),
    }),
  }),
  run: async (payload, io) => {
    const { filePath, fileName, id, userId, chatId } = payload;
    const tableName =
      fileName
        .replace(/[^a-zA-Z\s]/g, "")
        .replace(/\s/g, "_")
        .toLowerCase() + id;

    const buffer = await getObjectByName({
      bucket: "docs",
      objectName: filePath,
    });

    const url = await getObjectUrl({
      bucket: "docs",
      objectName: filePath,
    });

    await io.logger.debug(`getObjectUrl`, { url });

    const fileStream = bufferToStream(buffer);
    const csvExample = await getCsvExample(fileStream);

    const messages = [
      {
        role: "system",
        content: `
        Given a CSV file with headers, generate a SQL script to create a table in ClickHouse. The table should only use the following data types: String, Date, and Float64. Do not use the Int32 data type. Do not use Number data type. The script should always create exactly one table. Table column names should be 100% same as in file. The CSV example provided will serve as the basis for the table structure.

        **Example CSV:**

        \`\`\`
        id,name,date joined,salary in current llc
        1,mr. basar,1994-03-21,29392.30
        \`\`\`

        **EXACT EXPECTED SQL Output:**

        \`\`\`sql
        CREATE TABLE IF NOT EXISTS ${tableName} (
            id Nullable(Number),
            name Nullable(String),
            \"date joined"\ Nullable(Date),
            \"salary in current llc"\ Nullable(Float64)
        ) ENGINE = Memory;
        \`\`\`

        – OUTPUT EXACT SQL QUERY.
        – YOUR OUTPUT WILL BE AUTOMATICALLY INSERTED DIRECTLY TO CLICKHOUSE.
        – DO NOT ADD ANY COMMENTS. ONLY DIRECT SQL SQUERY.
        – TABLE NAME MUST BE ${tableName}.
        `,
      },
      {
        role: "user",
        content:
          `ONLY USE String Date Float64 Number CLICKHOUSE DATATYPES\nTABLE NAME MUST BE ${tableName}\nExample of content:\n` +
          JSON.stringify(csvExample),
      },
    ];

    const tableSchema = await io.runTask(`generate sql by llm`, async () => {
      return (await generateCompletion(messages)) || "";
    });

    const sqlCreateTable = tableSchema
      .replace("```sql\n", "")
      .replace("```", "");

    await io.runTask(`create table in clickhouse`, async () => {
      await io.logger.debug(`query: ${sqlCreateTable}`);
      await clickhouse.query({ query: sqlCreateTable });
    });

    await io.runTask(`insert data in clickhouse`, async () => {
      const streamForInsert = bufferToStream(buffer);

      const res = await clickhouse.insert({
        table: tableName,
        values: streamForInsert,
        format: "CSVWithNames",
        clickhouse_settings: {
          input_format_allow_errors_num: "99999999999999",
          input_format_allow_errors_ratio: parseFloat("0.99999999999999"),
          format_csv_delimiter: ";",
        },
      });

      await io.logger.debug(`insert data result:`, { res });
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
        .returning({ id: docs.id, name: docs.name });
    });
    await io.runTask(`sending event ${fileName} processed`, async () => {
      await sendEvent(
        {
          event: "dataroom_summarized",
          payload: {
            fileName,
            userId,
            doc_id: id,
          },
        },
        "user",
      );
      if (chatId) {
        await sendEvent(
          {
            event: "dataroom_summarized",
            payload: {
              fileName,
              chatId,
              doc_id: id,
            },
          },
          "chat",
        );
      }
    });
  },
});
