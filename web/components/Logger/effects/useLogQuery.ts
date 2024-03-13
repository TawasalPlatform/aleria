import { useParams, useRouter } from "next/navigation";
import { explodeFilter } from "./utils";

export default function useLogQuery() {
  const router = useRouter();
  const params = useParams();
  const query = (params.query as string[]) ?? [];
  const currentQuery = parseLogQuery(query.map(decodeURIComponent));

  const replaceMany = (
    newQueryValues: {
      [key: string]: string | undefined;
    },
    cleanPreviousQuery = false,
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

    router.replace(`/logs/${refreshedQuery}`);
  };
  const replace = (key: string, value: string | undefined) => {
    replaceMany({ [key]: value });
  };

  return { current: currentQuery, replace, replaceMany };
}

export const parseLogQuery = (query: string[]): { [key: string]: string } => {
  return query.reduce((acc, q) => {
    const [key, value] = explodeFilter(q, ":");
    return { ...acc, [key]: value };
  }, {});
};

export const joinLogQuery = (query: {
  [key: string]: string | undefined;
}): string => {
  return Object.entries(query)
    .map(([key, value]) =>
      value !== undefined ? `${key}:${value}` : undefined,
    )
    .filter((q) => q !== undefined)
    .join("/");
};

const keepReservedKeys = (query: { [key: string]: string }) => {
  return Object.entries(query).reduce((acc, [key, value]) => {
    if (isReservedLogKey(key)) {
      return { ...acc, [key]: value };
    }
    return acc;
  }, {});
};

export const isReservedLogKey = (key: string): boolean => {
  return ["from", "till"].includes(key);
};
