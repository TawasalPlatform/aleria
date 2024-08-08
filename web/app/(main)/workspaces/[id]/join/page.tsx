import { getMe } from "@/app/actions";
import { db, usersToChats } from "@aleria/db";
import { redirect } from "next/navigation";

export default async function Join({ params }: { params: { id: string } }) {
  const user = await getMe();

  await db.insert(usersToChats).values({ userId: user.id, chatId: params.id });

  return redirect(`/workspaces/${params.id}`);
}
