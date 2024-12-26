import { getMe } from "@/app/actions";
import {
  ChatRoles,
  chats,
  db,
  usersToChats,
  workspaceStrategies,
} from "@aleria/db";
import { sendEvent } from "@aleria/db/send-ws-event";
import { eq } from "drizzle-orm";
import { verify } from "hono/jwt";
import { redirect } from "next/navigation";

async function handleStrategyJoin(strategy: any, userId: string) {
  if (strategy.userId === userId) {
    return "/workspaces";
  }

  const [newStrategy] = await db
    .insert(workspaceStrategies)
    .values({
      userId,
      name: strategy.name,
      prompt: strategy.prompt,
      steps: strategy.steps,
    })
    .returning();

  return `/workspaces/create?templateId=${newStrategy.id}`;
}

async function handleChatJoin(
  chat: any,
  role: ChatRoles,
  userId: string,
  email: string,
) {
  await db
    .insert(usersToChats)
    .values({
      userId,
      chatId: chat.id,
      role,
    })
    .onConflictDoNothing();

  await sendEvent(
    {
      event: "user_joined",
      payload: {
        userId,
        email,
        chatName: chat.name,
        chatId: chat.id,
      },
      chatId: chat.id,
      userId,
    },
    "chat",
  );

  return `/chats/${chat.id}`;
}

async function validateToken(token: string) {
  try {
    const secret = process.env.AUTH_SECRET!;
    const payload = await verify(token, secret);
    const chatId = payload.sub as string;

    const chat = await db.query.chats.findFirst({
      where: eq(chats.id, chatId),
    });

    if (!chat) {
      throw new Error("chat not found");
    }

    return {
      type: "chat" as const,
      chat,
      role: payload.role as ChatRoles,
    };
  } catch {
    const strategy = await db.query.workspaceStrategies.findFirst({
      where: eq(workspaceStrategies.id, token),
    });
    if (strategy) return { type: "strategy" as const, strategy };
  }
  throw new Error("invalid token");
}

export default async function Join({ params }: { params: { token: string } }) {
  let path;

  try {
    const user = await getMe();
    const validation = await validateToken(params.token);

    path =
      validation.type === "strategy"
        ? await handleStrategyJoin(validation.strategy, user.id)
        : await handleChatJoin(
            validation.chat,
            validation.role,
            user.id,
            user.email,
          );
  } catch (error) {
    return (
      <form className="flex min-h-screen flex-col items-center justify-center gap-4">
        <h1 className="text-primary font-mono text-lg">token is invalid</h1>
      </form>
    );
  }

  redirect(path);
}
