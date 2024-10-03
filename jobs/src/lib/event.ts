import { SocketEvents } from "@aleria/db";

export const sendEvent = async <Event extends keyof SocketEvents>(
  body: {
    event: Event;
    payload: Parameters<SocketEvents[Event]>[0];
    userId?: string | null;
    chatId?: string | null;
  },
  scope: "user" | "chat" = "user",
) => {
  try {
    const response = await fetch(
      `${process.env.WS_API_URL}/send-event-${scope}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      },
    );

    return await response.json();
  } catch (err) {
    console.log(
      `error sending ${process.env.WS_API_URL}/send-event-${scope} event: ${err}`,
    );
  }
};
