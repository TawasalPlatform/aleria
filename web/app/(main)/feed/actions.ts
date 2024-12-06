"use server";

import { sendEvent } from "@aleria/db/send-ws-event";

export const expandHistory = async (
  userId: string,
  messageIds: string[],
  id: string,
) => {
  await sendEvent({
    event: "expand_history",
    payload: {
      messageIds: messageIds,
      id,
      userId,
    },
  });
};

export const shrinkHistory = async (
  userId: string,
  messageIds: string[],
  id: string,
) => {
  await sendEvent({
    event: "shrink_history",
    payload: {
      messageIds,
      id,
      userId,
    },
  });
};

export const sendEmail = async (
  userId: string,
  messageId: string,
  chatId: string | null,
  to_email: string,
  subject: string,
  body_markdown: string,
) => {
  try {
    await sendEvent({
      event: "send_email",
      payload: {
        messageId,
        userId,
        to_email,
        subject,
        body_markdown,
        chatId,
      },
    });
  } catch (err) {
    console.log("error sending email: ", { err });
  }
};

export const changeChart = async (
  userId: string,
  messageId: string,
  role: string,
  options: any,
) => {
  await sendEvent({
    event: "chart_changed",
    payload: {
      userId,
      messageId,
      role,
      options,
    },
  });
};
