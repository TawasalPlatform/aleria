import { upsertMessage } from "@aleria/db";
import { nanoid } from "nanoid";
import { wsLogger } from "../logger";

type Payload = {
  id: string;
  userId: string;
  title: string;
  summary?: string;
};

export const onMeetingSummarized = async ({
  userId,
  summary,
  title,
  id,
}: Payload) => {
  const logger = wsLogger({ id: userId });

  try {
    await upsertMessage({
      id: nanoid(),
      chatId: null,
      role: "meeting_summary",
      content: JSON.stringify({ summary, title, id }),
      userId,
    });
  } catch (e) {
    logger.error(`on summarized error:`, { e });
  }
};
