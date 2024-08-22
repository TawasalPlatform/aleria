import { createAction } from "@aleria/actions/src/utils/create";
import { ulogger } from "@aleria/actions/src/utils/logger";
import { db, docs, StrippedDoc } from "@aleria/db";
import { createClient } from "@clickhouse/client";
import { format } from "date-fns";
import { eq } from "drizzle-orm";

const currentDate = format(new Date(), "MMMM yyyy");

export const sql_query = createAction({
  name: "sql_query",
  prompt: `Use this action when you have sql table. If user asks something relative dates, you must reason based on current date: ${currentDate}. If not asked about dates – don't use it. The query must be in clickhouse acceptable format`,

  schema: {
    connectionId: "id of database connection",
    query: "your sql query",
  },

  action: async function (payload) {
    const { userId, params } = payload;
    const logger = ulogger({ id: userId });

    const database = await db.query.docs.findFirst({
      where: eq(docs.id, params.connectionId),
    });
    if (database && database.summary) {
      const clickhouse = createClient({
        url: database.summary,
      });

      try {
        const result = await clickhouse.query({
          query: decodeURIComponent(params.query as string),
        });

        const json = await result.json();

        logger.debug("sql-query → json", { json });

        return { data: json.data };
      } catch (err) {
        logger.error("Error performing sql query: ", { err });

        return { error: "Error performing sql query" };
      }
    }
  },
});

export function getSqlSources(docs: StrippedDoc[]) {
  const res = "";

  const connectionsWithTables = docs
    .map((doc) => {
      if (doc.kind === "sqlconnection") {
        const connection = doc.name?.split(" ")[2];
        const tables = docs.filter(
          (table) => table.kind === "sqltable" && table.parentDocId === doc.id,
        );

        return ` Database ${doc.name} with id ${doc.id} with tables: ${tables.map((table) => `Table ${table.name} with schema ${table.summary}`)}`;
      }
    })
    .join("\n");

  return `You have access to these databases and tables: \n
${connectionsWithTables}
  `;
}
