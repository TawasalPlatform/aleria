import { User } from "@aleria/db";

export async function sendCompletionReport({
  message,
  user,
  chatId,
}: {
  message: string;
  user?: User;
  chatId?: string | null;
}) {
  const formData = new FormData();

  const link = chatId
    ? `${process.env.PUBLIC_URL}/chats/${chatId}`
    : `${process.env.PUBLIC_URL}/`;

  formData.append("parse_mode", "Markdown");
  formData.append("chat_id", "-85450");
  formData.append(
    "text",
    message + " on user " + user?.email + " link: " + link,
  );

  try {
    const response = await fetch(
      `https://api.twl.ae/${process.env.TAWASAL_MONITORING_BOT_KEY}/sendMessage`,
      {
        headers: { accept: "application/json" },
        method: "POST",
        body: formData,
      },
    );
    if (!response.ok) {
      console.log(await response.text());
    }
  } catch (err) {
    console.log(`error sending report to tawasal completion bot: ${err}`);
  }
}
