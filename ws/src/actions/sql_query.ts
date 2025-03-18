import { datalake, db, docs, StrippedDoc } from "@aleria/db";
import { getDocs } from "@aleria/ws/src/actions/dataroom/list_files";
import { getCurrentDate } from "@aleria/ws/src/actions/system";
import { createAction } from "@aleria/ws/src/actions/utils/create";
import { ulogger } from "@aleria/ws/src/actions/utils/logger";
import { and, eq } from "drizzle-orm";
import postgres from "postgres";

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
  connectionId: string | undefined;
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

        return `Database with connection id ${doc.id}. USE THIS CONNECTION ID INSTEAD OF DATABASE NAME. with tables:\n\n${tables}`;
      }
      return null;
    })
    .filter(Boolean);

  return connectionsWithTables.length > 0
    ? `You have access to these databases and tables:\n${connectionsWithTables.join("\n")}`
    : "";
}

export async function action(payload: {
  chatId?: string | null;
  userId: string;
  params: Params;
}) {
  const { userId, chatId, params } = payload;
  const logger = ulogger({ id: userId });
  const decodedQuery = decodeURIComponent(params.query as string);

  logger.debug("payload", { payload });

  async function getConnection() {
    if (params.connectionId) {
      const database = await db.query.docs.findFirst({
        where: and(
          eq(docs.id, params.connectionId),
          eq(docs.kind, "sqlconnection"),
        ),
      });

      if (database && database.summary) {
        const dbName = new URL(database?.summary!).pathname.substring(1);

        return `postgresql://${process.env.DATALAKE_DB_USER}:${process.env.DATALAKE_DB_PASS}@${process.env.DATALAKE_DB_HOST}:${process.env.DATALAKE_DB_PORT}/${dbName}?search_path=public`;
      }
    }

    const tableIds = (await getDocs(userId, chatId))
      .filter(({ kind }) => kind === "sqltable")
      .map(({ id }) => id);

    const dbUserName = userId.replaceAll("-", "_");

    for (const id of tableIds) {
      await datalake.grantAccess(userId, id);
    }

    if (
      process.env.DATALAKE_DB_HOST &&
      process.env.DATALAKE_DB_PORT &&
      process.env.DATALAKE_DB_NAME
    ) {
      return `postgresql://${dbUserName}:${dbUserName}@${process.env.DATALAKE_DB_HOST}:${process.env.DATALAKE_DB_PORT}/${process.env.DATALAKE_DB_NAME}?search_path=${tableIds.join(",").toLowerCase()}`;
    } else {
      throw Error("no datalake envs");
    }
  }

  const connectionString = await getConnection();

  const sql = postgres(connectionString, {
    prepare: false,
  });

  try {
    const result = await sql.unsafe(decodedQuery);
    await sql.end();

    if (result.length > 300) {
      return {
        error: `overbroadly select without any aggregate, required to use one of ${requiredClauses.join(", ")} or be with function or agregate function`,
        instructions:
          "ask user to give more specific request. don't give him techincal required clauses, ask in natural language. explain that data presented, but needs to be more specific.",
      };
    }

    logger.debug("sql-query → json", { json: result });

    return {
      instructions:
        "before answering user's question provide an overview in human language of query you have performed, describe what filters you have used, what edge cases of including/not including data may be presented. don't give him raw sql query, it is not helpful. give human readable explanation. also don't repeat results in text because he already have them on his screen.",
      result: result as any[],
    };
  } catch (err: any) {
    logger.error("error performing sql query: ", { err });
    await sql.end();

    return {
      error: `error performing sql query ${err}`,
      instructions:
        "seems there's an issue with the query. try to analyse it and find root causes of an error, if needed generate a new query where is presented error will be fixed",
    };
  }
}

export const sql_query = createAction<Params, Result>({
  name: "sql_query",
  prompt: `Use this action when you have sql table. If user asks something relative dates, you must reason based on current date: ${getCurrentDate()}. If not asked about dates – don't use it. The query must be in PostgreSQL acceptable format`,

  schema: {
    connectionId:
      "id of database connection or null if no connectionId provided. DO NOT USE DATABASE NAME, ONLY USE CONNECTION ID THAT IS PROVIDED WITH DATABASE",
    query: "your sql query",
  },
  plans: ["pro", "enterprise", "ultimate"],

  action,
});
