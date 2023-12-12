import { get } from "@/app/actions";
import Chat from "@/components/Chat";
import AgentButtons from "./AgentButtons";

export default async function ChatPage({ params }: { params: { id: string } }) {
  const agent = await get(params.id);

  return (
    <div className="p-6 w-9/12 mx-auto">
      {agent && <AgentButtons agent={agent} />}
      <p className="text-sm text-muted-foreground mt-4">
        {agent?.instructions}
      </p>
      {agent && <Chat config={agent} />}
    </div>
  );
}
