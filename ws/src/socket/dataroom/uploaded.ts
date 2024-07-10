import { add } from "@aleria/db";
import { nanoid } from "nanoid";
import { wsLogger } from "../../logger";

export const onUploaded = async ({ fileName, userId }: any) => {
  const logger = wsLogger({ id: userId });
  logger.debug("caught upload event");

  try {
    await add({
      id: nanoid(),
      agentId: null,
      role: "dataroom_uploaded",
      content: JSON.stringify({ fileName }),
      userId,
    });
  } catch (e) {
    logger.error(`message_send error:`, { e });
  }
};
