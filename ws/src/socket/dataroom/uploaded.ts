import { addMessage } from "@aleria/db";
import { nanoid } from "nanoid";
import { wsLogger } from "../../logger";

export const onUploaded = (userId: string) => async (payload: any) => {
  const logger = wsLogger({ id: userId });
  logger.debug("caught upload event");
  const { fileName } = payload;

  try {
    await addMessage({
      id: nanoid(),
      agentId: null,
      role: "dataroom_uploaded",
      content: JSON.stringify({ fileName }),
      userId: userId,
    });
  } catch (e) {
    logger.error(`message_send error:`, { e });
  }
};
