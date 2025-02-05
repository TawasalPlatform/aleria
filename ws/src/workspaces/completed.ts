import { getUserById, Step } from "@aleria/db";
import { sendMessage } from "@aleria/ws/src/chats/send";
import { nanoid } from "nanoid";
import { wsLogger } from "../logger";

export type Payload = {
  elapsedSeconds: number;
  prompt?: string | null;
  title?: string;
  result?: string;
  userId?: string | null;
  chatId?: string;
  plan?: Step[] | undefined;
};

export const onCompleted = async (result: Payload) => {
  const logger = wsLogger({ id: result.userId });
  logger.debug("workspace completed event: ", result);

  try {
    const user = await getUserById(result.userId);
    if (user) {
      await sendMessage({
        id: nanoid(),
        role: "workspace_completed",
        chatId: null,
        content: JSON.stringify({
          result,
        }),
        user,
      });
    }
  } catch (e) {
    logger.error(`on workspace completed event error:`, { e });
  }
};
