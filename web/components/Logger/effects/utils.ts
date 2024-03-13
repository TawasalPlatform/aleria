export const explodeFilter = (
  filter: string,
  separator: string,
): [string, string] => {
  const foundSeparator = filter.indexOf(separator);
  const key = filter.slice(0, foundSeparator);
  const value = filter.slice(foundSeparator + separator.length);
  return [key, value];
};

export function explodeFilters(filters: string[]): Filter[] {
  return filters
    .map((f: string): Filter | undefined => {
      // split using regex until first colon
      const [key, rawValue] = explodeFilter(f, ":");
      if (!rawValue) {
        return undefined;
      }

      const [operator, value] = extractOperator(rawValue);

      if (key in timeOperators) {
        return ["timestamp", timeOperators[key], rawValue];
      }
      const prefix = isExtra(key) ? "extra ->> " : "";
      return [`${prefix}${key}`, operator, value];
    })
    .filter((f): f is Filter => f !== undefined);
}

type FilterOperator = "like" | "eq" | "neq" | "gte" | "lte"; // other operators here PostgrestFilterBuilder

const operators: { [key: string]: FilterOperator } = {
  "~": "like",
  "!": "neq",
  "=": "eq",
  "<=": "lte",
  ">=": "gte",
};

export const timeOperators: { [key: string]: FilterOperator } = {
  from: "gte",
  till: "lte",
};

export function extractOperator(value: string): [FilterOperator, string] {
  const rawOperator = value.substring(0, 1);
  if (rawOperator in operators) {
    console.log("key uses matcher", rawOperator);
    return [operators[rawOperator], value.substring(1)] as const;
  } else {
    return ["eq", value] as const;
  }
}
export type Filter = [string, FilterOperator, string];

function isExtra(key: string) {
  return !["message", "domain"].includes(key);
}
