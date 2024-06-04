import { IO } from "@trigger.dev/sdk";

import { db, docs } from "@aleria/db";

export async function updateDocTask(
  cacheKey: string,
  io: IO,
  doc: typeof docs.$inferInsert,
) {
  return await io.runTask(cacheKey, async () => {
    return await db
      .update(docs)
      .set(doc)
      .returning({ id: docs.id, name: docs.name, userId: docs.userId });
  });
}
