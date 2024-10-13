import { db, docs, nanoid } from "@aleria/db";
import * as clickhouse from "@aleria/db/clickhouse";
import { getPublicConnectionString } from "@aleria/db/clickhouse";
import invoke from "@aleria/jobs/src/invoke";
import { Logger } from "@aleria/ws/src/logger";
import { User } from "@aleria/ws/src/socket";
import { and, eq } from "drizzle-orm";
import { SocketClient } from "..";

export const onDataroomCreateDatabase =
  (user: User, logger: Logger, socket: SocketClient) =>
  async (payload: {
    chatId: string | undefined;
    userId: string;
    defaultPath: string | null | undefined;
  }) => {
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

    await db.insert(docs).values({
      id,
      name: name,
      kind: "sqlconnection",
      filePath: path,
      userId: payload.userId,
      summary: getPublicConnectionString(username, password, database),
    });

    socket.emit("revalidate", `/dataroom/${payload.chatId}`);
  };

export const onDataroomSyncDatabase =
  (user: User, logger: Logger, socket: SocketClient) =>
  async (payload: { id: string }) => {
    const database = await db.query.docs.findFirst({
      where: and(eq(docs.id, payload.id), eq(docs.userId, user.id)),
    });
    if (!database) {
      logger.error("Connection is not found");
      return;
    }
    invoke.clickhouseRefreshConnection({ docId: database.id });
  };
