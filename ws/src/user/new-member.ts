import { db, teams, upsertMessage } from "@aleria/db";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { wsLogger } from "../logger";

type Payload = {
  userId: string;
  email: string;
  teamId: string;
};

export const onNewMember = async ({ userId, teamId, email }: Payload) => {
  const logger = wsLogger({ id: userId });

  try {
    const [team] = await db.select().from(teams).where(eq(teams.id, teamId));

    await upsertMessage({
      id: nanoid(),
      chatId: null,
      role: "new_member",
      content: JSON.stringify({ email, team: team.name }),
      userId: team.ownerId,
    });
  } catch (e) {
    logger.error(`on joined error:`, { e });
  }
};
