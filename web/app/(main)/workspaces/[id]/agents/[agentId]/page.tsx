import { SectionHeader } from "@/app/(main)/workspaces/[id]/workspace";
import { getAgent, getMe } from "@/app/actions";
import { Chat } from "@/components/chat";
import { getAgentMessages } from "@aleria/db";

export default async function WorkspaceAgent({
  params: { agentId, id: workspaceId },
}: {
  params: { agentId: string; id: string };
}) {
  const agent = await getAgent(agentId);
  const messages = await getAgentMessages(agentId);

  const user = await getMe();

  return (
    <>
      <SectionHeader
        title="Execution"
        desc={agent?.name || "Pipeline of doing"}
      />
      {agent && (
        <Chat user={user} agent={agent} initialMessages={messages} noHints />
      )}
    </>
  );
}
