import { db, docs, getTableByConnection, messages, nanoid } from "@aleria/db";
import * as clickhouse from "@aleria/db/clickhouse";
import { getPublicConnectionString } from "@aleria/db/clickhouse";
import invoke from "@aleria/jobs/src/invoke";
import { and, eq } from "drizzle-orm";
import { io } from "..";

export const onDataroomCreateDatabase = async (payload: {
  chatId: string | null | undefined;
  userId: string;
  defaultPath: string | null | undefined;
}) => {
  const { chatId, userId } = payload;
  const id = nanoid(7);

  const username = `user_${nanoid(7)}`;
  const password = nanoid(32);
  const database = `db_${nanoid(7)}`;

  await clickhouse.createDatabase(database);
  await clickhouse.createUser(username, password);
  await clickhouse.grantAccess(database, username);

  const name = `database connection ${database}`;

  const path = payload?.defaultPath
    ? `${payload.defaultPath}/${name}`
    : `${payload?.userId}/${name}`;

  const summary = getPublicConnectionString(username, password, database);

  const [createdDb] = await db
    .insert(docs)
    .values({
      id,
      name: name,
      kind: "sqlconnection",
      filePath: path,
      userId,
      summary,
    })
    .returning();

  await db.insert(messages).values({
    id: nanoid(),
    chatId,
    role: "sqlconnection_created",
    content: JSON.stringify({ summary, chatId }),
    userId,
  });

  await db.insert(messages).values({
    id: nanoid(),
    chatId: null,
    role: "sqlconnection_created",
    content: JSON.stringify({ summary, chatId }),
    userId,
  });

  io.to(`user-${userId}`).emit("connections_updated", { userId });
  return createdDb;
};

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

  invoke.clickhouseRefreshConnection({ docId: database.id });
};
