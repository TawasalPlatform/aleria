import { getMe } from "@/app/actions";
import { chats, db, usersToChats } from "@aleria/db";
import { sendEvent } from "@aleria/jobs/src/lib/event";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

export default async function Join({ params }: { params: { id: string } }) {
  const user = await getMe();

  const chat = await db.query.chats.findFirst({
    where: eq(chats.id, params.id),
  });

  await db
    .insert(usersToChats)
    .values({ userId: user.id, chatId: params.id })
    .onConflictDoNothing();

  await sendEvent({
    event: "user_joined",
    payload: {
      userId: user?.id,
      email: user?.email,
      chatName: chat?.name,
      chatId: chat?.id,
    },
  });

  await sendEvent(
    {
      event: "user_joined",
      payload: {
        userId: user?.id,
        email: user?.email,
        chatName: chat?.name,
        chatId: chat?.id,
      },
    },
    "chat",
  );

  return redirect(`/notes/${params.id}`);
}
