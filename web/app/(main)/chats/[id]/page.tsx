import { getChat } from "@/app/actions";
import { ChatKind } from "@aleria/db";
import { redirect } from "next/navigation";

export default async function ChatPage({ params }: { params: { id: string } }) {
  const chat = await getChat(params.id);

  const getForwardLink = (id?: string | null, kind?: ChatKind | null) => {
    if (kind === "workspace") {
      return `/workspaces/${id}`;
    }
    if (kind === "meeting") {
      return `/calendar/${id}`;
    }
    return `/${kind}/${id}`;
  };

  redirect(getForwardLink(chat?.id, chat?.kind));

  return <div></div>;
}
