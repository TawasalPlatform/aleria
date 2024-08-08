import { SocketClient } from "..";
import { type Logger } from "../logger";
import type { User } from "../socket";

type Payload = {
  chatId?: string | null;
};

export const onAbort =
  (user: User, ulogger: Logger, socket: SocketClient) =>
  async (payload: Payload) => {
    const controllers = socket.data.fetchControllers;

    Object.keys(controllers).forEach((key) => {
      if (key.startsWith(`${payload?.chatId || "feed"}:`)) {
        controllers[key].abort();
      }
    });
  };
