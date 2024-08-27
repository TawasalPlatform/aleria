import { IO } from "@trigger.dev/sdk";

import { db, docs } from "@aleria/db";
import { sendEvent } from "@aleria/jobs/src/lib/event";

export async function insertDocTask(
  cacheKey: string,
  io: IO,
  doc: typeof docs.$inferInsert,
  chatId: string | null,
) {
  return await io.runTask(cacheKey, async () => {
    const [{ id, name, userId }] = await db
      .insert(docs)
      .values(doc)
      .returning({ id: docs.id, name: docs.name, userId: docs.userId });

    await sendEvent(
      {
        event: "dataroom_uploaded",
        payload: {
          fileName: doc.name,
          files: [id],
          chatId,
        },
        chatId,
      },
      "user",
    );

    if (chatId) {
      await sendEvent(
        {
          event: "dataroom_uploaded",
          payload: {
            fileName: doc.name,
            chatId,
            files: [id],
          },
        },
        "chat",
      );
    }

    return { id, name, userId };
  });
}
