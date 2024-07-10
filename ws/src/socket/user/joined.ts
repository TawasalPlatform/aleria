import { add } from "@aleria/db";
import { nanoid } from "nanoid";
import { wsLogger } from "../../logger";

export const onJoined = async ({ userId, email, agentName }: any) => {
  const logger = wsLogger({ id: userId });

  try {
    await add({
      id: nanoid(),
      agentId: null,
      role: "user_joined",
      content: JSON.stringify({ email, agentName }),
      userId,
    });
  } catch (e) {
    logger.error(`on joined error:`, { e });
  }
};
