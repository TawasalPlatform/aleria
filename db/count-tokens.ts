import { db, messages as msg } from "@aleria/db/index";
import { eq } from "drizzle-orm";

interface Tokenize {
  count: number;
  max_model_len: number;
  tokens: number[];
}

const wsres = ``;

export async function count() {
  let counter = 0;

  const messages = await db.query.messages.findMany({
    where: eq(msg.chatId, ""),
  });

  console.log({ length: messages.length });

  for (const message of messages) {
    if (message.role === "assistant") {
      const tokenizeRes = await fetch("https://api.r.aleria.cloud/tokenize", {
        method: "POST",
        body: JSON.stringify({
          model: "Qwen/Qwen2.5-72B-Instruct",
          prompt: message.content,
          add_special_tokens: true,
        }),
      });
      const { count } = (await tokenizeRes.json()) as Tokenize;
      console.log({ count });
      counter += count;
    }
  }

  console.log("final count is: ", counter);
}

count().catch((error) => {
  console.error("script failed:", error);
  process.exit(1);
});
