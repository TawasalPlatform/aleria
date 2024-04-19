import { PropsWithChildren } from "react";

import { getAgent, getHistory } from "@/app/actions";
import { Chat } from "@/components/chat";
import { getActiveAgentDocs } from "@aleria/drizzle";

export default async function AgentLayout({
  children,
  params,
}: PropsWithChildren<{ params: { id: string } }>) {
  const agent = await getAgent(params.id);
  const initialMessages = await getHistory(params.id);

  const activeAgentDocs = await getActiveAgentDocs(params.id);

  return (
    <>
      <div className="pwa:h-screen h-dvh sm:h-full sm:overflow-scroll grow absolute bg-background md:static z-40 md:z-0 top-0 bottom-0 right-0 left-0">
        {agent && (
          <Chat
            id={agent.id}
            agent={agent}
            initialMessages={initialMessages}
            docs={activeAgentDocs}
          />
        )}
      </div>

      {children}
    </>
  );
}
