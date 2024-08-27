import { db, docs } from "@aleria/db";
import { clickhouse } from "@aleria/db/clickhouse";
import { sendEvent } from "@aleria/jobs/src/lib/event";
import { getObjectByName } from "@aleria/jobs/src/minio";
import { client } from "@aleria/jobs/src/trigger";
import { invokeTrigger } from "@trigger.dev/sdk";
import { eq } from "drizzle-orm";
import z from "zod";

export const insertSqlJob = client.defineJob({
  id: "insert-sql",
  name: "insert sql file",
  version: "0.0.1",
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

    const buffer = await getObjectByName({
      bucket: "docs",
      objectName: filePath,
    });

    const tableName = await io.runTask(`table name`, async () => {
      return (
        fileName
          .replace(/[^a-zA-Z\s]/g, "")
          .replace(/\s/g, "_")
          .toLowerCase() +
        "_" +
        id
      );
    });

    await io.logger.debug("buffer", { buffer });

    await io.runTask(`create table in clickhouse`, async () => {
      // const dockerUrl = url.replace("localhost", "host.docker.internal");

      const sqlCreateTable = `CREATE TABLE ${tableName} ENGINE = MergeTree
                    ORDER BY tuple() AS
                    SELECT *
                    FROM file('${buffer}', 'MySQLDump')
                  );`;

      await io.logger.debug("table creation query", { sqlCreateTable });

      await clickhouse.query({ query: sqlCreateTable });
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
            chatId,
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
