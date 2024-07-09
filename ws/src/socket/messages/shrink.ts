import { db, messages } from "@aleria/db";
import { eq, inArray, sql } from "drizzle-orm";

export const onShrink = (userId: string) => async (payload: any) => {
  const { messageIds, id } = payload;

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
  } catch (err) {
    console.log(err);
  }
};
