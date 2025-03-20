import { getUserById, Step } from "@aleria/db";
import { sendMessage } from "@aleria/ws/src/chats/send";
import { nanoid } from "nanoid";
import { wsLogger } from "../logger";

export type Payload = {
  elapsedSeconds: number;
  prompt?: string | null;
  title?: string;
  summary?: string;
  tldr?: string;
  userId?: string | null;
  chatId?: string;
  plan?: Step[] | undefined;
};

export const onCompleted = async (result: Payload) => {
  const logger = wsLogger({ id: result.userId });
  logger.debug("workflow completed event: ", result);

  try {
    const user = await getUserById(result.userId);
    const { summary, ...rest } = result;

    if (user) {
      await sendMessage({
        id: nanoid(),
        role: "workflow_completed",
        chatId: null,
        content: JSON.stringify({
          result: rest,
        }),
        user,
      });
    }
  } catch (e) {
    logger.error(`on workflow completed event error:`, { e });
  }
};
