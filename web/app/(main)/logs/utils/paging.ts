import { parseLogQuery } from "@/app/(main)/logs/utils/utils";

export function extractPaging(rawQuery: string[] | undefined): {
  page: number;
  limit: number;
} {
  const filters = parseLogQuery(rawQuery);

  return {
    page: Number(filters.page ?? "1"),
    limit: Number(filters.limit ?? defaultPageLimit),
  };
}

export const defaultPageLimit = 100;
