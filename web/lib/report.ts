import { User } from "@aleria/db";

export async function sendCompletionReport({
  message,
  user,
}: {
  message: string;
  user?: Partial<User>;
}) {
  const formData = new FormData();
  formData.append("parse_mode", "Markdown");
  formData.append("chat_id", "-85450");
  formData.append("text", message + " on user " + user?.email);

  try {
    const response = await fetch(
      `https://api.twl.ae/${process.env.TAWASAL_COMPLETION_REPORT_BOT_KEY}/sendMessage`,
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
