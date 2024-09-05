import { Logger } from "@/logger";
import { User } from "@/socket";
import { db, docs, nanoid } from "@aleria/db";
import * as clickhouse from "@aleria/db/clickhouse";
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

function getPublicConnectionString(
  user: string,
  password: string,
  database: string,
) {
  const connection = new URL(process.env.CLICKHOUSE_PUBLIC_URL!);

  connection.username = user;
  connection.password = password;
  connection.pathname = database;

  return connection.toString();
}
