import { db } from "..";

export async function getDomains() {
  return (await db.query.domains.findMany()).map(({ name }) => name);
}
