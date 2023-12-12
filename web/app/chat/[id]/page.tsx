import { get } from "@/app/actions";
import Chat from "@/components/Chat";

export default async function ChatPage({ params }: { params: { id: string } }) {
  const agent = await get(params.id);

  return <>{agent && <Chat config={agent} />}</>;
}
