import { fetchControllers } from "@aleria/ws/src/chats/send";
import { SocketClient } from "..";
import { type Logger } from "../logger";
import type { User } from "../socket";

type Payload = {
  chatId?: string | null;
};

export const onAbort =
  (user: User, ulogger: Logger, socket: SocketClient) =>
  async (payload: Payload) => {
    // Iterate over the keys of the Map
    for (const key of fetchControllers.keys()) {
      if (key.startsWith(`${payload?.chatId || "feed"}:`)) {
        fetchControllers.get(key)?.abort();
      }
    }
  };
