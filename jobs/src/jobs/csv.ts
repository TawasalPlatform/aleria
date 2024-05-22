import { clickhouse } from "@/src/clickhouse";
import { generateCompletion } from "@/src/jobs/llm";
import { extractTableSchema, getCsvExample } from "@/src/lib/getCsvExample";
import { client } from "@/trigger";
import { db, docs } from "@aleria/drizzle";
import { invokeTrigger } from "@trigger.dev/sdk";
import { eq } from "drizzle-orm";
import fs from "fs";
import path from "path";
import z from "zod";

export const insertCsvJob = client.defineJob({
  id: "insert-csv",
  name: "Insert csv file",
  version: "0.1.7",
  trigger: invokeTrigger({
    schema: z.object({
      filePath: z.string(),
      fileName: z.string(),
      parentId: z.string(),
      id: z.string(),
    }),
  }),
  run: async (payload, io) => {
    const { filePath, fileName, id } = payload;
    const tableName =
      fileName
        .replace(/[^a-zA-Z\s]/g, "")
        .replace(/\s/g, "_")
        .toLowerCase() + id;
    const resolvedPath = path.resolve(process.cwd(), filePath);
    const fileStream = fs.createReadStream(resolvedPath);
    const content = await getCsvExample(resolvedPath);

    await io.logger.debug("example csv content", { content });

    const messages = [
      {
        role: "system",
        content: `
        Given a CSV file with headers, generate a SQL script to create a table in ClickHouse. The table should only use the following data types: String, Date, and Float64. Do not use the Int32 data type. The script should always create exactly one table. Table column names should be lowercase and snakecase. The CSV example provided will serve as the basis for the table structure.

        **Example CSV:**

        \`\`\`
        column1,column2,column3
        value1,value2,value3
        \`\`\`

        **Expected SQL Output:**

        \`\`\`sql
        CREATE TABLE example_table (
            column1 String,
            column2 Date,
            column3 Float64
        ) ENGINE = MergeTree()
        ORDER BY column1;
        \`\`\``,
      },
      {
        role: "user",
        content:
          "ONLY USE String Date Float64 CLICKHOUSE DATATYPES" +
          JSON.stringify(content),
      },
    ];

    const tableSchema = await io.runTask(`generate sql by llm`, async () => {
      return await generateCompletion(messages);
    });

    const fields = await io.runTask(`extract table schema`, async () => {
      return extractTableSchema(tableSchema);
    });

    await io.runTask(`create table in clickhouse`, async () => {
      const createTableSql = `CREATE TABLE IF NOT EXISTS ${tableName} (${(
        fields || ""
      )
        .replace(/[^a-zA-Z0-9\s]/g, "")
        .replace(/\s/g, "_")
        .toLowerCase()}) ENGINE = Memory;`;
      await io.logger.debug("table creation query", { createTableSql });

      await clickhouse.query({ query: createTableSql });
    });

    await io.runTask(`insert data in clickhouse`, async () => {
      const result = await clickhouse.insert({
        table: tableName,
        values: fileStream,
        format: "CSVWithNames",
        clickhouse_settings: {
          format_csv_delimiter: ";",
        },
      });

      if (!result.executed) {
        throw new Error("Insert failed!");
      }

      return result as {};
    });

    await io.runTask(`update in database info of ${fileName}`, async () => {
      const schema = await clickhouse.query({
        query: `SHOW CREATE TABLE ${tableName}`,
      });

      const schemaParsed = ((await schema.json()).data as any[])[0].statement;
      const summary = `This database contains this schema:\n${schemaParsed}`;

      await clickhouse.close();

      return await db
        .update(docs)
        .set({
          id: payload.id,
          description: fileName,
          rawData: "",
          summary,
          kind: "file",
          filePath,
        })
        .where(eq(docs.id, id))
        .returning({ id: docs.id, description: docs.description });
    });
  },
});
