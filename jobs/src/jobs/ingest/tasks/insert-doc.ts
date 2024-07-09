import { IO } from "@trigger.dev/sdk";

import { sendEvent } from "@/src/lib/event";
import { db, docs } from "@aleria/db";

export async function insertDocTask(
  cacheKey: string,
  io: IO,
  doc: typeof docs.$inferInsert,
) {
  return await io.runTask(cacheKey, async () => {
    const [{ id, name, userId }] = await db
      .insert(docs)
      .values(doc)
      .returning({ id: docs.id, name: docs.name, userId: docs.userId });

    await sendEvent(
      {
        event: "dataroom_uploaded",
        user_id: userId,
        payload: {
          fileName: doc.name,
          user_id: userId,
          files: [id],
        },
      },
      "user",
    );

    return { id, name, userId };
  });
}
