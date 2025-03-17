import { explodeFilter } from "@/app/(main)/logs/utils/filters";

export const parseLogQuery = (
  query: string[] | undefined,
): { [key: string]: string } => {
  return (
    query?.map(decodeURIComponent).reduce((acc, q) => {
      const [key, value] = explodeFilter(q, ":");
      return { ...acc, [key]: value };
    }, {}) ?? {}
  );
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

export const keepReservedKeys = (query: { [key: string]: string }) => {
  return Object.entries(query).reduce((acc, [key, value]) => {
    if (isReservedLogKey(key)) {
      return { ...acc, [key]: value };
    }
    return acc;
  }, {});
};

export const isReservedLogKey = (key: string): boolean => {
  return ["columns", "realtime", "offset", "limit", "from", "till"].includes(
    key,
  );
};
