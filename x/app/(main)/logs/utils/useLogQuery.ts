"use client";

import { extractColumns } from "@/app/(main)/logs/utils/columns";
import {
  joinLogQuery,
  keepReservedKeys,
  parseLogQuery,
} from "@/app/(main)/logs/utils/utils";
import { useParams, useRouter } from "next/navigation";

export function useLogQuery() {
  const router = useRouter();
  const params = useParams();
  const query = (params.query as string[]) ?? [];
  const currentQuery = parseLogQuery(query);

  const replaceMany = (
    newQueryValues: {
      [key: string]: string | undefined;
    },
    cleanPreviousQuery = false,
    lastItem = "",
  ) => {
    const previousQuery = cleanPreviousQuery
      ? keepReservedKeys(currentQuery)
      : currentQuery;
    const newQuery = { ...previousQuery, ...newQueryValues };
    const refreshedQuery = joinLogQuery(newQuery);
    console.log(
      "redirecting due to query change",
      newQueryValues,
      refreshedQuery,
    );

    router.replace(`/logs/${refreshedQuery}${lastItem ? `#${lastItem}` : ""}`);
  };
  const replace = (key: string, value: string | undefined, lastItem = "") => {
    replaceMany({ [key]: value }, false, lastItem);
  };

  const addColumn = (column: string) => {
    replace(
      "columns",
      [...extractColumns(currentQuery.columns), column].join(","),
    );
  };

  const removeColumn = (column: string) => {
    replace(
      "columns",
      extractColumns(currentQuery.columns)
        .filter((c) => c !== column)
        .join(","),
    );
  };

  return {
    current: currentQuery,
    replace,
    replaceMany,
    addColumn,
    removeColumn,
  };
}
