import { upsertMessage } from "@aleria/db";
import { nanoid } from "nanoid";
import { wsLogger } from "../logger";

type Payload = {
  fileName?: string | null;
  userId?: string | null;
};

export const onUploaded = async ({ fileName, userId }: Payload) => {
  const logger = wsLogger({ id: userId });
  logger.debug("upload event from dataroom: ", { fileName, userId });

  try {
    await upsertMessage({
      id: nanoid(),
      chatId: null,
      role: "dataroom_uploaded",
      content: JSON.stringify({ fileName }),
      userId,
    });
  } catch (e) {
    logger.error(`message_send error:`, { e });
  }
};
