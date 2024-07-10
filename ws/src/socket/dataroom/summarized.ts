import { addMessage } from "@aleria/db";
import { nanoid } from "nanoid";
import { wsLogger } from "../../logger";

export const onSummarized = (userId: string) => async (payload: any) => {
  const logger = wsLogger({ id: userId });
  logger.debug("caught summarized event");
  const { fileName } = payload;

  try {
    await addMessage({
      id: nanoid(),
      agentId: null,
      role: "dataroom_summarized",
      content: JSON.stringify({ fileName }),
      userId: userId,
    });
  } catch (e) {
    logger.error(`message_send error:`, { e });
  }
};
