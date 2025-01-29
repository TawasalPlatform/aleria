import { db, deleteDoc, docs } from "@aleria/db";
import { sendEvent } from "@aleria/db/send-ws-event";
import { and, desc, eq, ne } from "drizzle-orm";

type Payload = {
  docId: string;
  chatId: string | undefined;
  userId: string | undefined;
};

export const onFileDeleted = async ({ docId, userId, chatId }: Payload) => {
  try {
    if (userId) {
      const parentDoc = await db.query.docs.findFirst({
        where: eq(docs.id, docId),
      });

      const allDocs = await db.query.docs.findMany({
        where: and(eq(docs.userId, userId), ne(docs.kind, "chunk")),
        orderBy: desc(docs.createdAt),
        columns: {
          id: true,
          name: true,
          kind: true,
          etag: true,
          versionId: true,
          runId: true,
          userId: true,
          parentDocId: true,
          summary: true,
          filePath: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      const childs = allDocs.filter((doc) =>
        doc?.filePath.startsWith(`${parentDoc?.filePath}/`),
      );

      await deleteDoc(docId);

      await Promise.all(
        childs?.map(async ({ id }) => {
          await deleteDoc(id);
        }),
      );
    }

    if (chatId) {
      await sendEvent(
        {
          event: "file_deleted",
          payload: { chatId },
        },
        "chat",
      );
    } else {
      await sendEvent(
        {
          event: "file_deleted",
          payload: { userId },
        },
        "user",
      );
    }
  } catch (e) {
    console.error(`on folder rename error:`, { e });
  }
};
