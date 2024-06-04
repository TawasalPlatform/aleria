import { parseLogQuery } from "@/app/(main)/logs/utils/utils";

export function extractColumnsFromQuery(rawQuery: string[] | undefined) {
  return extractColumns(parseLogQuery(rawQuery).columns);
}

export function extractColumns(columns: string | undefined) {
  return columns?.split(",").filter((c) => c) ?? [];
}
