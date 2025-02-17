import { upsertMessage } from "@aleria/db";
import { nanoid } from "nanoid";
import { wsLogger } from "../logger";

type Payload = {
  fileName?: string | null;
  userId?: string | null;
  chatId?: string | null;
  docId: string;
};

export const onCsvUploaded = async ({
  fileName,
  chatId,
  docId,
  userId,
}: Payload) => {
  const logger = wsLogger({ id: userId });
  logger.debug("csv uploaded: ", { fileName, chatId, userId });

  try {
    if (chatId) {
      await upsertMessage({
        id: nanoid(),
        chatId: chatId,
        role: "csv_uploaded",
        content: JSON.stringify({ fileName, docId, chatId }),
        userId,
      });
    }

    await upsertMessage({
      id: nanoid(),
      chatId: null,
      role: "csv_uploaded",
      content: JSON.stringify({ fileName, docId, chatId }),
      userId,
    });
  } catch (e) {
    logger.error(`csv uploaded event error:`, { e });
  }
};
