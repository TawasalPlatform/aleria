import { Execute } from "@/app/(main)/workspaces/[id]/agents/[agentId]/execute";
import { getAgent, getMe } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { getAgentMessages, getWorkspace } from "@aleria/db";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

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
      <div className="bg-background sticky top-0 z-50">
        <header className="flex items-center justify-between pb-2">
          <div>
            <h2 className="mb-1 text-xl font-medium">Execution</h2>
            <p className="text-muted-foreground/50 text-sm">
              {agent?.name || "Pipeline of doing"}
            </p>
          </div>
          <Button asChild variant="ghost" size="icon">
            <Link href={`/agents/${agentId}`}>
              <ArrowUpRight size={20} />
            </Link>
          </Button>
        </header>
      </div>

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
