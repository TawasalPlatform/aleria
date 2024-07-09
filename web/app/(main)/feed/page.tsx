import { getMe } from "@/app/actions";
import { Chat } from "@/components/chat";
import { SelectProvider } from "@/lib/chat/select";
import { getFeed } from "@aleria/db";

export default async function Feed() {
  const user = await getMe();
  const messages = await getFeed(user?.id);

  return (
    <>
      {/* {messages && messages!.length > 0 ? ( */}
      <SelectProvider>
        <Chat user={user} feed initialMessages={messages} />
      </SelectProvider>
      {/* ) : (
        <Onboarding />
      )} */}
    </>
  );
}
