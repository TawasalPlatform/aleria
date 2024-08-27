import { upsertMessage } from "@aleria/db";
import { nanoid } from "nanoid";
import { wsLogger } from "../logger";

type Payload = {
  userId: string;
  email: string;
  chatName?: string | null;
};

export const onJoined = async ({ userId, email, chatName }: Payload) => {
  const logger = wsLogger({ id: userId });

  try {
    await upsertMessage({
      id: nanoid(),
      chatId: null,
      role: "user_joined",
      content: JSON.stringify({ email, chatName }),
      userId,
    });
  } catch (e) {
    logger.error(`on joined error:`, { e });
  }
};
