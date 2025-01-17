export async function report(text: string) {
  const formData = new FormData();

  formData.append("parse_mode", "Markdown");
  formData.append("chat_id", "-85450");
  formData.append("text", text);

  try {
    const response = await fetch(
      `https://api.twl.ae/${process.env.TAWASAL_BOT_KEY}/sendMessage`,
      {
        headers: { accept: "application/json" },
        method: "POST",
        body: formData,
      },
    );
    if (!response.ok) {
      console.error("cannot send report", {
        req: text,
        res: await response.text(),
        code: response.status,
      });
    } else {
      console.log("report sent");
    }
  } catch (err) {
    console.error(
      `error sending report to tawasal completion bot: ${err} ${text}`,
    );
  }
}
