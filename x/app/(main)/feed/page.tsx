import { getMe } from "@/app/actions";
import { Chat } from "@/components/chat";
import { SelectProvider } from "@/lib/chat/select";
import { getChats, getFeed } from "@aleria/db";

export default async function Feed() {
  const user = await getMe();

  const messages = await getFeed(user.id);
  const chatList = await getChats(user.id);

  return (
    <SelectProvider chatList={chatList}>
      <Chat feed rights="chat" user={user} initialMessages={messages} />
    </SelectProvider>
  );
}
