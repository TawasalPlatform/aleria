export const sendEvent = async (
  body: {
    event: string;
    payload: any;
    user_id?: string | null;
    chatId?: string;
  },
  scope: "user" | "chat",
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
