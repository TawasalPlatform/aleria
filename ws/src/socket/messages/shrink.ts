import { db, messages } from "@aleria/db";
import { eq, inArray, sql } from "drizzle-orm";
import { wsLogger } from "../../logger";

type Payload = {
  userId: string;
  messageIds: string[];
  id: string;
};

export const onShrink = async ({ messageIds, id, userId }: Payload) => {
  const logger = wsLogger({ id: userId });
  logger.debug("onShrink event with payload: ", { userId, messageIds, id });

  try {
    await db
      .update(messages)
      .set({
        content: sql.raw(
          `(jsonb_set(content::jsonb, '{isExpanded}', 'false'::jsonb))`,
        ),
      })
      .where(eq(messages.id, id));

    await db
      .update(messages)
      .set({ role: sql.raw(`CONCAT(role, '_summarized')`) })
      .where(inArray(messages.id, messageIds));
  } catch (e) {
    logger.error("on shrink error", { e });
  }
};
