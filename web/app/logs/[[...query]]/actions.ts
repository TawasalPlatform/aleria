"use server";
import { extractColumnsFromQuery } from "@/app/logs/utils/columns";
import { explodeFilters } from "@/app/logs/utils/filters";
import { extractPaging } from "@/app/logs/utils/paging";
import { queries } from "@aleria/drizzle";
import { sql } from "drizzle-orm";
export async function getLogs(rawQuery?: string[]) {
  try {
    const dbQuery = queries.getLogs();

    if (rawQuery?.length) {
      const explodedFilters = explodeFilters(rawQuery.map(decodeURIComponent));
      console.log("Exploded filters", explodedFilters);
      const dbFilters = explodedFilters.map(([key, operator, value]) => {
        return sql.raw(`${key} ${operator} ${value}`);
      });
      if (dbFilters.length > 0) {
        queries.addLogsFilter(dbQuery, dbFilters);
      }
    }

    const { limit } = extractPaging(rawQuery);
    dbQuery.limit(limit);

    console.log("logs query", dbQuery.toSQL());
    const columns = extractColumnsFromQuery(rawQuery);

    const data = await dbQuery.execute();

    // const graphQuery = db
    //   .select({
    //     timestamp: sql`date_trunc('minute', ${logs.timestamp})`,
    //     count: sql`count(*)`,
    //   })
    //   .from(logs)
    //   .orderBy(asc(sql`${logs.timestamp}`))
    //   .groupBy(sql`${logs.timestamp}`);

    // console.log("graphsql", graphQuery.toSQL());

    // const graph = await graphQuery.execute();
    return {
      logs: data,
      columns: columns,
      // graph
    };
  } catch (err) {
    console.error("logs gathering failed", err);
    throw err;
  }
}
