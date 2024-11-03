import { getChat } from "@/app/actions";
import { redirect } from "next/navigation";

export const kindToRoute = {
  meeting: "calendar",
  workspace: "workspaces",
  dataroom: "dataroom",
  notes: "notes",
  books: "books",
  mail: "mail",
};

export default async function ChatPage({ params }: { params: { id: string } }) {
  const chat = await getChat(params.id);

  if (chat?.kind) {
    redirect(`/${kindToRoute[chat?.kind]}/${params.id}`);
  }

  return <div></div>;
}
