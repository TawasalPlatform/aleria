import { clickhouse } from "@/src/clickhouse";
import { client } from "@/trigger";
import { db, docs } from "@aleria/db";

import { cronTrigger } from "@trigger.dev/sdk";

export const scheduledInsertFromCh = client.defineJob({
  id: "clickhouse-scheduled",
  name: "insert DDL of tables",
  version: "0.0.1",
  trigger: cronTrigger({
    cron: "* * * * *",
  }),
  run: async (payload, io) => {
    const users = await db.query.users.findMany();

    const chTablesQuery = await clickhouse.query({
      query: `SHOW TABLES`,
    });

    const chTables = (await chTablesQuery.json()).data as { name: string }[];

    await io.runTask(`update db with clickhouse ddls`, async () => {
      const DDLs = await Promise.all(
        chTables.map(async (table) => {
          const schema = await clickhouse.query({
            query: `SHOW CREATE TABLE ${table.name}`,
          });
          return {
            name: table.name,
            definition: ((await schema.json()).data as any[])[0].statement,
          };
        }),
      );

      await io.logger.debug("all ch tables with DDLs: ", {
        DDLs,
      });

      for (const { id, email } of users) {
        const result = await db
          .insert(docs)
          .values(
            DDLs.map(({ name, definition }) => ({
              id: id + name + definition,
              summary: definition,
              name: name + ".clickhouse",
              filePath: `${id}/${name}`,
              kind: "sqltable" as any,
              userId: id,
            })),
          )
          .returning()
          .onConflictDoNothing();

        await io.logger.debug(
          "return value of drizzle insert inside user" + email,
          {
            result,
          },
        );
      }
    });
  },
});
