import { db, messages } from "@aleria/db";
import { eq, inArray, sql } from "drizzle-orm";
import { wsLogger } from "../../logger";

type Payload = {
  userId: string;
  messageIds: string[];
  id: string;
};

export const onExpand = async ({ userId, messageIds, id }: Payload) => {
  const logger = wsLogger({ id: userId });
  logger.debug("onExpand event with payload: ", { userId, messageIds, id });

  try {
    await db
      .update(messages)
      .set({
        content: sql.raw(
          `(jsonb_set(content::jsonb, '{isExpanded}', 'true'::jsonb))`,
        ),
      })
      .where(eq(messages.id, id));

    await db
      .update(messages)
      .set({ role: sql.raw(`SUBSTRING(role, 1, CHAR_LENGTH(role) - 11)`) })
      .where(inArray(messages.id, messageIds));
  } catch (e) {
    logger.error("on expand error", { e });
  }
};
