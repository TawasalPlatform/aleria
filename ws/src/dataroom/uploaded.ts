import { upsertMessage } from "@aleria/db";
import { nanoid } from "nanoid";
import { wsLogger } from "../logger";

type Payload = {
  fileName?: string | null;
  userId?: string | null;
  chatId?: string | null;
};

export const onUploaded = async ({ fileName, chatId, userId }: Payload) => {
  const logger = wsLogger({ id: userId });
  logger.debug("upload event from dataroom: ", { fileName, chatId, userId });

  try {
    if (chatId) {
      await upsertMessage({
        id: nanoid(),
        chatId: chatId,
        role: "dataroom_uploaded",
        content: JSON.stringify({ fileName }),
        userId,
      });
    }

    await upsertMessage({
      id: nanoid(),
      chatId: null,
      role: "dataroom_uploaded",
      content: JSON.stringify({ fileName, chatId }),
      userId,
    });
  } catch (e) {
    logger.error(`upload event error:`, { e });
  }
};
