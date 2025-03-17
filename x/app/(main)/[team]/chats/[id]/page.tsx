import { kindToRoute } from "@/app/(main)/[team]/chats/[id]/kindToRoute";
import { getChat } from "@/app/actions";
import { redirect } from "next/navigation";

export default async function ChatPage(props: {
  params: Promise<{ id: string }>;
}) {
  const params = await props.params;
  const chat = await getChat(params.id);

  if (chat?.kind) {
    redirect(`/${kindToRoute[chat?.kind]}/${params.id}`);
  }

  return <div></div>;
}
