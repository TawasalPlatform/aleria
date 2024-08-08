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
      payload: {
        messageIds: messageIds,
        id: id,
        userId,
      },
    },
    "user",
  );
};

export const sendEmail = async (
  userId: string,
  messageId: string,
  chatId: string | null,
  params: {
    to_email: string;
    subject: string;
    body_markdown: string;
  },
) => {
  try {
    await sendEvent(
      {
        event: "send_email",
        payload: {
          messageId,
          userId,
          to_email: params.to_email,
          subject: params.subject,
          body_markdown: params.body_markdown,
          chatId,
        },
      },
      "user",
    );
  } catch (err) {
    console.log("error sending email: ", { err });
  }
};
