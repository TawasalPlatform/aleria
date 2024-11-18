import { getCurrentDate } from "@aleria/actions/src/system";
import { createAction } from "@aleria/actions/src/utils/create";
import { ulogger } from "@aleria/actions/src/utils/logger";
import { db, docs, StrippedDoc } from "@aleria/db";
import { getPrivateConnectionString } from "@aleria/db/clickhouse";
import { createClient } from "@clickhouse/client";
import { eq } from "drizzle-orm";

const requiredClauses = [
  "where",
  "order by",
  "group by",
  "join",
  "distinct",
  "having",
  "count",
];

type Params = {
  connectionId: string;
  query: string;
};

type Result = any[];

export function getSqlSources(docs: StrippedDoc[]) {
  const connectionsWithTables = docs
    .map((doc) => {
      if (doc.kind === "sqlconnection") {
        const tables = docs
          .filter(
            (table) =>
              table.kind === "sqltable" && table.parentDocId === doc.id,
          )
          .map((table) => `Table ${table.name} with schema:\n${table.summary}`)
          .join(", ");

        return `Database with connection id ${doc.id} with tables:\n\n${tables}`;
      }
      return null;
    })
    .filter(Boolean);

  return connectionsWithTables.length > 0
    ? `You have access to these databases and tables:\n${connectionsWithTables.join("\n")}`
    : "";
}

export async function action(payload: { userId: string; params: Params }) {
  const { userId, params } = payload;
  const logger = ulogger({ id: userId });
  const decodedQuery = decodeURIComponent(params.query as string);

  logger.debug("payload", { payload });

  const database = await db.query.docs.findFirst({
    where: eq(docs.id, params.connectionId),
  });

  if (database && database.summary) {
    const connection = getPrivateConnectionString(database.summary);
    const clickhouse = createClient({
      url: connection,
    });

    try {
      const result = await clickhouse.query({
        query: decodedQuery,
      });

      const json = await result.json();

      if (json.data.length > 300) {
        return {
          error: `overbroadly select without any aggregate, required to use one of ${requiredClauses.join(", ")} or be with function or agregate function`,
          instructions:
            "ask user to give more specific request. don't give him techincal required clauses, ask in natural language. explain that data presented, but needs to be more specific.",
        };
      }

      logger.debug("sql-query → json", { json });

      return {
        instructions:
          "before answering user's question provide an overview in human language of query you have performed, describe what filters you have used, what edge cases of including/not including data may be presented. don't give him raw sql query, it is not helpful. give human readable explanation. also don't repeat results in text because he already have them on his screen.",
        result: json.data as any[],
      };
    } catch (err: any) {
      logger.error("error performing sql query: ", { err });

      return {
        error: `error performing sql query ${err}`,
        instructions:
          "seems there's an issue with the query. try to analyse it and find root causes of an error, if needed generate a new query where is presented error will be fixed",
      };
    }
  } else {
    return {
      error: "can't find this connectionId",
      instructions:
        "seems the connectionId you're trying to access doesn't exist, verify passed connection ID",
    };
  }
}

export const sql_query = createAction<Params, Result>({
  name: "sql_query",
  prompt: `Use this action when you have sql table. If user asks something relative dates, you must reason based on current date: ${getCurrentDate()}. If not asked about dates – don't use it. The query must be in clickhouse acceptable format`,

  schema: {
    connectionId: "id of database connection",
    query: "your sql query",
  },

  action,
});
