import { PropsWithChildren } from "react";

import { getAgent, getHistory } from "@/app/actions";
import { getAgentDocs } from "@/app/agents/[id]/dataroom/actions";
import { transformToHierarchy } from "@/app/agents/[id]/dataroom/utils";
import { Chat } from "@/components/chat";

export default async function AgentLayout({
  children,
  params,
}: PropsWithChildren<{ params: { id: string } }>) {
  const agent = await getAgent(params.id);
  const initialMessages = await getHistory(params.id);

  const agentDocs = await getAgentDocs(params.id);
  const nestedDocs = transformToHierarchy(agentDocs);

  return (
    <>
      <div className="pwa:h-screen h-dvh sm:h-full sm:overflow-scroll grow absolute bg-background md:static z-40 md:z-0 top-0 bottom-0 right-0 left-0">
        {agent && (
          <Chat
            id={agent.id}
            agent={agent}
            initialMessages={initialMessages}
            docs={nestedDocs}
          />
        )}
      </div>

      {children}
    </>
  );
}
