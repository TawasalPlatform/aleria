import { db, messages } from "@aleria/db";
import { eq, sql } from "drizzle-orm";
import { wsLogger } from "../logger";

type Payload = {
  userId: string;
  url: string;
  messageId: string;
};

export const onDownload = async ({ userId, url, messageId }: Payload) => {
  const logger = wsLogger({ id: userId });
  logger.debug("onDownload event with payload: ", { userId, url });

  try {
    await db
      .update(messages)
      .set({
        content: sql.raw(
          `(jsonb_set(content::jsonb, '{result,active}', 'false'::jsonb))`,
        ),
      })
      .where(eq(messages.id, messageId));
  } catch (e) {
    logger.error("on expand error", { e });
  }
};
