import { getChat, getMe, getWorkspacesList } from "@/app/actions";
import { getChatMessages, getChats } from "@aleria/db";
import Flow from "./flow";

export default async function ChatPage({ params }: { params: { id: string } }) {
  const user = await getMe();
  const chat = await getChat(params.id);
  const messages = await getChatMessages(params.id);
  const chatList = await getChats(user.id);
  const workspaces = await getWorkspacesList();

  return (
    <div className="h-screen w-screen">
      <Flow messages={messages} chatId={params.id} />
    </div>
  );
}
