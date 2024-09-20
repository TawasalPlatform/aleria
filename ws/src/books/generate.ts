import {
  books,
  db,
  getChatDocs,
  Model,
  User,
  type ServerToClientEvents,
} from "@aleria/db";

import { get as getChat } from "@aleria/ws/src/chat/parser";
import { eq } from "drizzle-orm";
import { io } from "../";
import { getGenerateSystemPrompt } from "./prompts";

type Payload = {
  chatId: string;
  block: any;
  content: string;
  model: Model;
};

export const onBlockGenerate =
  (user: User) =>
  async ({ chatId, block, content, model }: Payload) => {
    console.log("on generate block payload", { chatId, block, content });

    const targetBook = await db.query.books.findFirst({
      where: eq(books.id, chatId),
    });

    io.in(`user-${user.id}`).socketsJoin(`chat-${chatId}`);

    const emit = (eventName: keyof ServerToClientEvents, payload?: any) => {
      io.to(`chat-${chatId}`).emit(eventName, payload);
    };

    const sources = await getChatDocs(chatId);
    console.log("block: ", block.value[0]);
    const prompt =
      block?.value[0]?.children[0]?.text === "/"
        ? "Based on the content of book generate chapter, write as long as possible"
        : `Now you are working on block with content: ${block?.value[0]?.children[0]?.text}`;

    const messages = [
      {
        role: "system",
        content: getGenerateSystemPrompt({
          docs: sources,
          prompt: targetBook?.prompt!,
          content,
        }),
      },
      { role: "user", content: prompt },
    ];

    const acc = await getChat({
      body: {
        messages,
        stream: true,
        max_tokens: 50000,
      },
      model,
      cbs: {
        onToken: (token, acc) => {
          emit("generate_book-chunk", {
            chatId,
            blockId: block.id,
            acc,
          });
        },
      },
    });

    emit("generate_book-stream-finish", {
      chatId,
      blockId: block.id,
      acc,
    });
  };
