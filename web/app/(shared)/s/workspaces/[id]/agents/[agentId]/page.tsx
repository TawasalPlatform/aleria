import { Chat } from "@/components/chat";
import { getAgent, getAgentMessages } from "@aleria/db";

export default async function WorkspaceAgent({
  params: { agentId, id: workspaceId },
}: {
  params: { agentId: string; id: string };
}) {
  const agent = await getAgent(agentId);
  const messages = await getAgentMessages(agentId);

  return (
    <div className="grow">
      {agent && (
        <Chat
          agent={agent}
          initialMessages={messages}
          noHints
          noContainer
          noTextarea
        />
      )}
    </div>
  );
}
