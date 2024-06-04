import { sql } from "drizzle-orm";
import { customType } from "drizzle-orm/pg-core";

export const json = <TData>(name: string) =>
  customType<{ data: TData; driverData: TData }>({
    dataType() {
      return "json";
    },
    toDriver(val: TData) {
      return sql`(((${JSON.stringify(val)})::json)#>> '{}')::json`;
    },
    fromDriver(value): TData {
      return value as TData;
    },
  })(name);
