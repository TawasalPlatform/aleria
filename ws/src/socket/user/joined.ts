import { addMessage } from "@aleria/db";
import { nanoid } from "nanoid";
import { wsLogger } from "../../logger";

export const onJoined = (userId: string) => async (payload: any) => {
  const logger = wsLogger({ id: userId });

  const { email, agentName } = payload;

  try {
    await addMessage({
      id: nanoid(),
      agentId: null,
      role: "user_joined",
      content: JSON.stringify({ email, agentName }),
      userId,
    });
  } catch (e) {
    logger.error(`message_send error:`, { e });
  }
};
