import { PropsWithChildren } from "react";

import { getAgent, getMe } from "@/app/actions";
import { Chat } from "@/components/chat";
import { SelectProvider } from "@/lib/chat/select";
import { getAgentMessages } from "@aleria/db";

export default async function ChatLayout({
  children,
  params,
}: PropsWithChildren<{ params: { id: string } }>) {
  const user = await getMe();
  const agent = await getAgent(params.id);
  const initialMessages = await getAgentMessages(params.id);

  return (
    <div className="flex grow flex-col md:flex-row">
      {agent && (
        <SelectProvider>
          <Chat
            id={agent.id}
            agent={agent}
            user={user}
            initialMessages={initialMessages}
          />
        </SelectProvider>
      )}
      <div className="sticky top-0 h-screen">{children}</div>
    </div>
  );
}
