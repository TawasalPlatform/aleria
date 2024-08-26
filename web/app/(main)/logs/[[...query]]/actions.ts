"use server";

import { extractColumnsFromQuery } from "@/app/(main)/logs/utils/columns";
import { explodeFilters, Filter } from "@/app/(main)/logs/utils/filters";
import { extractPaging } from "@/app/(main)/logs/utils/paging";
import { Log } from "@/types/common";
import { clickhouse } from "@aleria/db/clickhouse";
// import { getAllLogs } from "@aleria/db";
// import { addLogsFilter, getAllLogs } from "@aleria/db";

async function logs(filters: Filter[], limit: number, offset: number) {
  const query = `
      SELECT *
      FROM logs
      ${
        filters.length
          ? `
        WHERE (
          ${filters
            .map(
              ([key, operator, value]) => `
            ${key} ${operator} ${value}
          `,
            )
            .join("AND")}
        )
        `
          : ""
      }
      ORDER BY timestamp DESC
      LIMIT ${limit}
      OFFSET ${offset}
    `;
  console.log("[logs] query", query);

  const result = await clickhouse.query({
    query,
  });
  return (await result.json<Log>()).data;
}

export async function getLogs(rawQuery?: string[]) {
  try {
    const columns = extractColumnsFromQuery(rawQuery);

    const { limit, offset } = extractPaging(rawQuery);

    const filters = explodeFilters(rawQuery?.map(decodeURIComponent) ?? []);

    const data = await logs(filters, limit, offset);
    return {
      logs: data,
      columns,
    };
  } catch (err) {
    console.error("logs gathering failed", err);
    throw err;
  }
}
