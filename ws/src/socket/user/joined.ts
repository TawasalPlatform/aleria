import { upsertMessage } from "@aleria/db";
import { nanoid } from "nanoid";
import { wsLogger } from "../../logger";

type Payload = {
  userId: string;
  email: string;
  agentName: string;
};

export const onJoined = async ({ userId, email, agentName }: Payload) => {
  const logger = wsLogger({ id: userId });

  try {
    await upsertMessage({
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
