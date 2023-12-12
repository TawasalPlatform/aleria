import { get } from "@/app/actions";
import Chat from "@/components/Chat";
import AgentButtons from "../../../components/Chat/ChatButtons";

export default async function ChatPage({ params }: { params: { id: string } }) {
  const agent = await get(params.id);

  return (
    <div className="p-6 w-9/12 mx-auto">{agent && <Chat config={agent} />}</div>
  );
}
