import { getChat, getMe, getWorkspacesList } from "@/app/actions";
import { findBook, getChatMessages, getChats } from "@aleria/db";
import { Book } from "./book";

export default async function BookPage({ params }: { params: { id: string } }) {
  const book = await findBook(params.id);
  const chat = await getChat(params.id);
  const user = await getMe();

  const initialMessages = await getChatMessages(params.id);
  const chatList = await getChats(user.id);
  const workspaces = await getWorkspacesList();

  return (
    chat && (
      <Book
        book={book}
        user={user}
        chat={chat}
        messages={initialMessages}
        chatList={chatList}
        workspaces={workspaces}
      />
    )
  );
}
