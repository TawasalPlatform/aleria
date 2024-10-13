import { Step } from "@aleria/db";
import { sendMessage } from "@aleria/ws/src/chats/send";
import { nanoid } from "nanoid";
import { wsLogger } from "../logger";

type Payload = {
  elapsedSeconds: number;
  prompt?: string | null;
  title?: string;
  result?: string;
  userId?: string | null;
  chatId?: string;
  plan?: Step[] | undefined;
};

export const onCompleted = async ({
  elapsedSeconds,
  prompt,
  title,
  result,
  userId,
  chatId,
  plan,
}: Payload) => {
  const logger = wsLogger({ id: userId });
  logger.debug("workspace completed event: ", {
    elapsedSeconds,
    prompt,
    title,
    result,
    userId,
    chatId,
    plan,
  });

  try {
    await sendMessage({
      id: nanoid(),
      role: "workspace_completed",
      chatId: null,
      content: JSON.stringify({
        params: {
          prompt,
          chatId,
          plan,
        },
        result: {
          title,
          content: result,
          elapsedSeconds,
        },
      }),
      withActions: true,
      user: { id: userId || "", email: "" },
    });
  } catch (e) {
    logger.error(`on workspace completed event error:`, { e });
  }
};
