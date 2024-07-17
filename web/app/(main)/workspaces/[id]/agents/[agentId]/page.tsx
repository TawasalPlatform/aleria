import { Execute } from "@/app/(main)/workspaces/[id]/agents/[agentId]/execute";
import { getAgent, getMe } from "@/app/actions";
import { getAgentMessages, getWorkspace } from "@aleria/db";

export default async function WorkspaceAgent({
  params: { agentId, id: workspaceId },
}: {
  params: { agentId: string; id: string };
}) {
  const agent = await getAgent(agentId);
  const messages = await getAgentMessages(agentId);
  const workspace = await getWorkspace(workspaceId);
  const user = await getMe();

  return (
    <>
      {agent && workspace && (
        <Execute
          workspace={workspace}
          user={user}
          agent={agent}
          messages={messages}
        />
      )}
    </>
  );
}
