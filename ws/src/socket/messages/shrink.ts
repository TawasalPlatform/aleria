import { db, messages } from "@aleria/db";
import { eq, inArray, sql } from "drizzle-orm";
import { wsLogger } from "../../logger";

export const onShrink = async ({ messageIds, id, userId }: any) => {
  const logger = wsLogger({ id: userId });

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
