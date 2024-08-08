import { db, messages } from "@aleria/db";
import { eq, inArray, sql } from "drizzle-orm";
import { wsLogger } from "../logger";

type Payload = {
  userId: string;
  messageIds: string[];
  id: string;
};

export const onShrink = async (payload: Payload) => {
  const { messageIds, id, userId } = payload;
  const ulogger = wsLogger({ id: userId });

  ulogger.debug("onShrink event with payload: ", payload);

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
    ulogger.error("on shrink error", { e });
  }
};
