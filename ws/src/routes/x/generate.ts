import { get as getChat } from "@aleria/ws/src/chat/parser";
import { io } from "@aleria/ws/src/index";
import { generateSystem } from "@aleria/ws/src/routes/x/prompts";

import { Model, User, type ServerToClientEvents } from "@aleria/db";

import { db, generateName, nodes as nodesSchema } from "@aleria/db";

import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";

export default new Hono().post(
  "/",
  zValidator(
    "json",
    z.object({
      prompt: z.string(),
      parentId: z.string(),
      model: z.custom<Model>(),
    }),
  ),

  async (c) => {
    const user = c.var.user;
    const { prompt, parentId, model } = c.req.valid("json");

    const name = await generateName(prompt);

    await db
      .update(nodesSchema)
      .set({ data: { name, prompt } })
      .where(eq(nodesSchema.id, parentId));

    generateFlow({ prompt, parentId, user, model });

    return c.json({ name }, 200);
  },
);

export async function generateFlow({
  parentId,
  prompt,
  user,
  model,
}: {
  prompt: string;
  parentId: string;
  model: Model;
  user: User;
}) {
  const emit = (eventName: keyof ServerToClientEvents, payload?: any) => {
    io.to(`user-${user.id}`).emit(eventName, payload);
  };

  const messages = [
    {
      role: "system",
      content: generateSystem,
    },
    { role: "user", content: prompt },
  ];

  await getChat({
    body: {
      messages,
      stream: true,
      max_tokens: 16384,
    },
    userId: user.id,
    model,

    onToken: (token, acc) => {
      emit("flow-stream-chunk", {
        token,
        acc,
        parentId,
      });
    },

    onFinish: (acc) => {
      emit("flow-stream-finish", {
        acc,
        parentId,
      });
    },
  });
}
