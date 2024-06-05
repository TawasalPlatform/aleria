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
      const [rawKey, rawValue] = explodeFilter(f, ":");
      if (!rawValue) {
        return undefined;
      }
      if (isIgnored(rawKey)) {
        return undefined;
      }

      const [operator, extractedValue] = explodeOperator(rawValue);

      if (rawKey in timeOperators) {
        return ["timestamp", timeOperators[rawKey], `'${rawValue}'`];
      }
      const key = isExtra(rawKey) ? parseExtraKey(rawKey) : rawKey;
      return [key, operator, extractedValue];
    })
    .filter((f): f is Filter => f !== undefined);
}

type FilterOperator = "like" | "=" | "!=" | "<=" | ">="; // other operators here PostgrestFilterBuilder

const operators: { [key: string]: FilterOperator } = {
  "": "=",
  "=": "=",
  "~": "like",
  "!": "!=",
  "<=": "<=",
  ">=": ">=",
};

export const timeOperators: { [key: string]: FilterOperator } = {
  from: ">=",
  till: "<=",
};

export function explodeOperator(raw: string): [FilterOperator, string] {
  const rawOperator = raw.substring(0, 1);
  const knownOperator = rawOperator in operators;
  const operator = knownOperator ? operators[rawOperator] : "=";
  const rawValue = raw.substring(knownOperator ? 1 : 0);
  const value = operator == "like" ? `'%${rawValue}%'` : `'${rawValue}'`;

  return [operator, value] as const;
}
export type Filter = [string, FilterOperator, string];

function isExtra(key: string) {
  return !["message", "domain"].includes(key);
}
function isIgnored(key: string) {
  return ["realtime", "offset", "limit", "columns"].includes(key);
}
function parseExtraKey(rawKey: string) {
  const path = rawKey.split(".");
  const endPath = path.pop();
  const middlePath = path.map((p) => `'${p}'->`);
  return `extra ->${middlePath}>'${endPath}'`;
}
