import { getMe } from "@/app/actions";
import {
  Chat,
  ChatRoles,
  chats,
  db,
  usersToChats,
  workflowStrategies,
} from "@aleria/db";
import { sendEvent } from "@aleria/db/send-ws-event";
import { eq } from "drizzle-orm";
import { verify } from "hono/jwt";
import { redirect } from "next/navigation";

async function handleStrategyJoin(
  strategy: typeof workflowStrategies.$inferSelect,
  userId: string,
) {
  if (strategy.userId === userId) {
    return "/workflows";
  }

  const [newStrategy] = await db
    .insert(workflowStrategies)
    .values({
      userId,
      name: strategy.name,
      prompt: strategy.prompt,
      steps: strategy.steps,
    })
    .returning();

  return `/workflows/create?templateId=${newStrategy.id}`;
}

async function handleChatJoin(
  chat: Chat,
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

  //fixme - onConflictDoNothing but still send event again even if joined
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
  } catch (e) {
    console.log(e);
  }
  throw new Error("invalid token");
}

export default async function Join({ params }: { params: { token: string } }) {
  let path;
  const user = await getMe();

  try {
    const chat = await db.query.chats.findFirst({
      where: eq(chats.inviteToken, params.token),
    });

    const strategy = await db.query.workflowStrategies.findFirst({
      where: eq(workflowStrategies.id, params.token),
    });

    if (chat?.id) {
      path = await handleChatJoin(chat, chat.inviteRole, user.id, user.email);
    } else if (strategy?.id) {
      path = await handleStrategyJoin(strategy, user.id);
    } else {
      const validation = await validateToken(params.token);
      path = await handleChatJoin(
        validation.chat,
        validation.role,
        user.id,
        user.email,
      );
    }
  } catch (error) {
    return (
      <form className="flex min-h-screen flex-col items-center justify-center gap-4">
        <h1 className="text-primary font-mono text-lg">token is invalid</h1>
      </form>
    );
  }

  redirect(path);
}
