import { parseLogQuery } from "@/app/(main)/logs/utils/utils";

export function extractPaging(rawQuery: string[] | undefined): {
  offset: number;
  limit: number;
} {
  const filters = parseLogQuery(rawQuery);

  return {
    offset: Number(filters.offset ?? "1"),
    limit: Number(filters.limit ?? defaultPageLimit),
  };
}

export const defaultPageLimit = 100;
