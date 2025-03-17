import { getMe } from "@/app/actions";
import { ChatRoles, chats, db, usersToChats } from "@aleria/db";
import { sendEvent } from "@aleria/db/send-ws-event";
import { eq } from "drizzle-orm";
import { verify } from "hono/jwt";
import { redirect } from "next/navigation";

//fixme get new one from v8
export default async function Join(props: {
  params: Promise<{ token: string }>;
}) {
  const params = await props.params;
  const user = await getMe();

  const secret = process.env.AUTH_SECRET!;

  let id;

  try {
    const payload = await verify(params.token, secret);
    const chatId = payload.sub as string;

    const chat = await db.query.chats.findFirst({
      where: eq(chats.id, chatId),
    });

    await db
      .insert(usersToChats)
      .values({ userId: user.id, chatId, role: payload.role as ChatRoles })
      .onConflictDoNothing();

    await sendEvent(
      {
        event: "user_joined",
        payload: {
          userId: user?.id,
          email: user?.email,
          chatName: chat?.name,
          chatId: chat?.id,
        },
        chatId: chat?.id,
        userId: user.id,
      },
      "chat",
    );

    id = chatId;
  } catch (error) {
    return (
      <form className="flex min-h-screen flex-col items-center justify-center gap-4">
        <h1 className="text-primary font-mono text-lg">token is invalid</h1>
      </form>
    );
  }

  redirect(`/chats/${id}`);
}
