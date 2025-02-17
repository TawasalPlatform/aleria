import { db, docs } from "@aleria/db";
import invoke from "@aleria/jobs/src/invoke";
import { and, eq } from "drizzle-orm";

export const onDataroomSyncDatabase = async (payload: {
  id: string;
  userId: string;
}) => {
  const database = await db.query.docs.findFirst({
    where: and(eq(docs.id, payload.id), eq(docs.userId, payload.userId)),
  });

  if (!database) {
    console.error("Connection is not found");
    return;
  }

  invoke.datalakeRefreshConnection({ docId: database.id });
};
