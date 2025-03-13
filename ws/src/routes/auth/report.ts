export async function sendReport({
  message,
  host,
  email,
  jobLink,
}: {
  message: string;
  email?: string;
  host?: string | null;
  jobLink?: string | null;
}) {
  const formData = new FormData();
  formData.append("parse_mode", "Markdown");
  formData.append("chat_id", "-63758");

  const text = host ? message + " from " + host : message;
  formData.append("text", text);

  if (email) {
    formData.append(
      "reply_markup",
      JSON.stringify({
        inline_keyboard: [
          [
            {
              text: "manage",
              url: `${process.env.PUBLIC_URL}/manage/${email}`,
            },
          ],
        ],
      }),
    );
  }

  if (jobLink) {
    formData.append(
      "reply_markup",
      JSON.stringify({
        inline_keyboard: [
          [
            {
              text: "check job",
              url: jobLink,
            },
          ],
        ],
      }),
    );
  }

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
      console.warn("report not ok", {
        message,
        host,
        status: response.status,
        res: await response.text(),
        jobLink,
      });
    }
  } catch (err) {
    console.log(`error sending report to tawasal bot: ${err}`);
  }
}
