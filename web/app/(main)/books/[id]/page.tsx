import { getMe } from "@/app/actions";
import { getChat, getChatMessages } from "@aleria/db";
import { findBook } from "../actions";
import { Book } from "./book";

export default async function BookPage({ params }: { params: { id: string } }) {
  const book = await findBook(params.id);
  const chat = await getChat(params.id);
  const user = await getMe();
  const initialMessages = await getChatMessages(params.id);

  return (
    chat && (
      <Book book={book} user={user} chat={chat} messages={initialMessages} />
    )
  );
}
