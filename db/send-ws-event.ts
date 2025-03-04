import { SocketEvents } from "@aleria/db";

// db will be lib + used in every service
// so i moved here send-event so dont need to install pdf shit from jobs
// in every service
// @deprecated drop this shit
/** @deprecated */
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
    console.log({ body });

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
