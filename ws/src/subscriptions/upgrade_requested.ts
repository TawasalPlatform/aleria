import {
  db,
  getSubByOwner,
  getUserByEmail,
  report,
  subscriptions,
  User,
} from "@aleria/db";
import { sendMessage } from "@aleria/ws/src/chats/send";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { SocketClient } from "..";
import { Logger } from "../logger";

type Payload = {
  owner?: string;
  plan: string;
  feature: string;
};

const instructions = `
- one of team members of user (owner of team) has requested to upgrade to the next plan to enable a specific feature;
- provide to the owner of team more info about this specific feature and plan overall, what other features this plan includes and etc.
`;

export const onUpgradeRequested =
  (user: User, ulogger: Logger, socket: SocketClient) =>
  async (payload: Payload) => {
    ulogger.debug("on upgrade requested", payload);

    try {
      const { plan, feature, owner } = payload;
      const request = `upgrade to ${plan} plan to enable ${feature}`;
      const teamUser = await getUserByEmail(owner || "");
      const subscription = await getSubByOwner(owner);

      if (user?.email === owner && subscription) {
        await report(`${owner} requested upgrade for plan ${plan}`);

        return await db
          .update(subscriptions)
          .set({ upgradeRequested: true })
          .where(eq(subscriptions.id, subscription.id));
      }

      if (teamUser) {
        await sendMessage({
          id: nanoid(),
          chatId: null,
          role: "upgrade_request",
          content: JSON.stringify({
            request,
            instructions,
          }),
          user: teamUser,
        });
      }
    } catch (e) {
      ulogger.error(`on upsert upgrade request error:`, { e });
    }
  };
