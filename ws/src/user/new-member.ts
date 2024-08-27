import { upsertMessage } from "@aleria/db";
import { nanoid } from "nanoid";
import { wsLogger } from "../logger";

type Payload = {
  userId?: string;
  email?: string;
  team?: string | null;
  teamId?: string;
};

export const onNewMember = async ({ userId, email, team, teamId }: Payload) => {
  const logger = wsLogger({ id: userId });

  try {
    await upsertMessage({
      id: nanoid(),
      chatId: null,
      role: "new_member",
      teamId,
      content: JSON.stringify({ email, team }),
      userId,
    });
  } catch (e) {
    logger.error(`on joined error:`, { e });
  }
};
