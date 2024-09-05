import { getChat } from "@/app/actions";
import { redirect } from "next/navigation";

export default async function ChatPage({ params }: { params: { id: string } }) {
  const chat = await getChat(params.id);

  const kindToRoute = {
    meeting: "calendar",
    workspace: "workspaces",
    dataroom: "dataroom",
    notes: "notes",
    books: "books",
  };

  if (chat?.kind) {
    redirect(`/${kindToRoute[chat?.kind]}/${params.id}`);
  }

  return <div></div>;
}
