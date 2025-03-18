import { sendEvent } from "@aleria/db/send-ws-event";
import { createAction } from "@aleria/ws/src/actions/utils/create";

export const send_email = createAction({
  name: "send_email",
  prompt: "send an email",
  schema: {
    to_email: "recipient address",
    from_email: "sender address",
    subject: "subject",
    body_markdown: "content in markdown",
    chatId: "chat id",
  },

  action: async function (payload) {
    try {
      console.log("send email");
    } catch (e) {
      console.error("Error sending email: ", e);
    }

    return sendEvent(
      {
        event: "send_email",
        payload: {
          to_email: payload.params.to_email,
          subject: payload.params.subject,
          body_markdown: payload.params.body_markdown,
          chatId: payload.params.chatId,
          userId: payload.userId,
          messageId: payload.actionMessageId,
        },
      },
      "user",
    );
  },
});
