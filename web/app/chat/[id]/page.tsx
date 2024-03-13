import { getAgent } from "@/app/actions";
import { Chat } from "@/components/Chat/Chat";

export default async function ChatPage({ params }: { params: { id: string } }) {
  const agent = await getAgent(params.id);
  return <>{agent && <Chat id={params.id} agent={agent[0]} />}</>;
}
