import { Logger } from "@/logger";
import { User } from "@/socket";
import { db, docs, nanoid } from "@aleria/db";
import * as clickhouse from "@aleria/jobs/src/clickhouse";
import { SocketClient } from "..";

export const onDataroomCreateDatabase =
  (user: User, logger: Logger, socket: SocketClient) =>
  async (payload: { chatId: string | undefined; userId: string }) => {
    const id = nanoid(7);

    const username = `user_${nanoid}`;
    const password = nanoid(32);
    const database = `db_${nanoid(7)}`;

    await clickhouse.createDatabase(database);
    await clickhouse.createUser(username, password);
    await clickhouse.grantAccess(database, username);

    const connectionURL = `http://${username}:${password}@${process.env.CLICKHOUSE_HOST}:8123/${database}?max_open_connections=100`;
    const name = `database connection ${database}`;
    await db.insert(docs).values({
      id,
      name: name,
      kind: "sqlconnection",
      filePath: `${payload.userId}/${name}`,
      userId: payload.userId,
      summary: connectionURL,
    });

    socket.emit("revalidate", `/dataroom/${payload.chatId}`);
  };
