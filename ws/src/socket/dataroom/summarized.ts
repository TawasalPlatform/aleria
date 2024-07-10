import { add } from "@aleria/db";
import { nanoid } from "nanoid";
import { wsLogger } from "../../logger";

export const onSummarized = async ({ userId, fileName }: any) => {
  const logger = wsLogger({ id: userId });
  logger.debug("caught summarized event");

  try {
    await add({
      id: nanoid(),
      agentId: null,
      role: "dataroom_summarized",
      content: JSON.stringify({ fileName }),
      userId,
    });
  } catch (e) {
    logger.error(`on summarized error:`, { e });
  }
};
