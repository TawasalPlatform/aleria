import { PropsWithChildren } from "react";

import { ResizableHandle, ResizablePanel } from "@/components/ui/resizable";

import { Chat } from "@/components/Chat/Chat";

import { getAgent, getHistory } from "@/app/actions";
import { getAgentDocs } from "@/app/agents/[id]/dataroom/actions";
import { transformToHierarchy } from "@/app/agents/[id]/dataroom/utils";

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
      <ResizablePanel
        defaultSize={65}
        minSize={40}
        className="pwa:h-screen h-dvh sm:h-full sm:overflow-scroll absolute bg-background md:static z-40 md:z-0 top-0 bottom-0 right-0 left-0"
      >
        <Chat
          id={agent.id}
          agent={agent}
          initialMessages={initialMessages}
          docs={nestedDocs}
        />
      </ResizablePanel>

      <ResizableHandle />

      {children}
    </>
  );
}
