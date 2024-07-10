"use server";

import { sendEvent } from "@aleria/jobs/src/lib/event";

export const expandHistory = async (
  userId: string,
  messageIds: string[],
  id: string | undefined,
) => {
  await sendEvent(
    {
      event: "expand_history",
      user_id: userId,
      payload: {
        messageIds: messageIds,
        id: id,
        userId,
      },
    },
    "user",
  );
};

export const shrinkHistory = async (
  userId: string,
  messageIds: string[],
  id: string | undefined,
) => {
  await sendEvent(
    {
      event: "shrink_history",
      user_id: userId,
      payload: {
        messageIds: messageIds,
        id: id,
        userId,
      },
    },
    "user",
  );
};
