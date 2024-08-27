import { upsertMessage } from "@aleria/db";
import { nanoid } from "nanoid";
import { wsLogger } from "../logger";

type Payload = {
  userId?: string | null;
  fileName: string;
};

export const onSummarized = async ({ userId, fileName }: Payload) => {
  const logger = wsLogger({ id: userId });
  logger.debug("caught summarized event");

  try {
    await upsertMessage({
      id: nanoid(),
      chatId: null,
      role: "dataroom_summarized",
      content: JSON.stringify({ fileName }),
      userId,
    });
  } catch (e) {
    logger.error(`on summarized error:`, { e });
  }
};
