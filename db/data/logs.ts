import { and, desc } from "drizzle-orm";
import { db, logs } from "..";

export function getAllLogs() {
  return db.select().from(logs).orderBy(desc(logs.timestamp));
}

export function addLogsFilter(query: any, filters: any) {
  return query.where(and(...filters));
}
