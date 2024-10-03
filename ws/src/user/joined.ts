import { upsertMessage } from "@aleria/db";
import { nanoid } from "nanoid";
import { wsLogger } from "../logger";

type Payload = {
  userId: string;
  email: string;
  chatName?: string | null;
  chatId?: string;
};

export const onJoined = async ({ userId, ...payload }: Payload) => {
  const logger = wsLogger({ id: userId });

  try {
    await upsertMessage({
      id: nanoid(),
      chatId: null,
      role: "user_joined",
      content: JSON.stringify(payload),
      userId,
    });
  } catch (e) {
    logger.error(`on joined error:`, { e });
  }
};
