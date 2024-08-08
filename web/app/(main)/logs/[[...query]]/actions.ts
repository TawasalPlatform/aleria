"use server";

import { extractColumnsFromQuery } from "@/app/(main)/logs/utils/columns";
import { explodeFilters } from "@/app/(main)/logs/utils/filters";
import { extractPaging } from "@/app/(main)/logs/utils/paging";
import { addLogsFilter, getAllLogs } from "@aleria/db";
import { sql } from "drizzle-orm";

export async function getLogs(rawQuery?: string[]) {
  try {
    const dbQuery = getAllLogs();

    if (rawQuery?.length) {
      const explodedFilters = explodeFilters(rawQuery.map(decodeURIComponent));
      console.log("Exploded filters", explodedFilters);

      const dbFilters = explodedFilters.map(([key, operator, value]) => {
        return sql.raw(`${key} ${operator} ${value}`);
      });
      if (dbFilters.length > 0) addLogsFilter(dbQuery, dbFilters);
    }

    const { limit, offset } = extractPaging(rawQuery);
    dbQuery.limit(limit);
    dbQuery.offset(offset);

    console.log("logs query", dbQuery.toSQL());
    const columns = extractColumnsFromQuery(rawQuery);

    const data = await dbQuery.execute();

    return {
      logs: data,
      columns,
    };
  } catch (err) {
    console.error("logs gathering failed", err);
    throw err;
  }
}
