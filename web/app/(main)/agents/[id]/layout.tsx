import { PropsWithChildren } from "react";

import { getAgent, getHistory, getMe } from "@/app/actions";
import { Chat } from "@/components/chat";
import { SelectProvider } from "@/lib/chat/select";

export default async function ChatLayout({
  children,
  params,
}: PropsWithChildren<{ params: { id: string } }>) {
  const user = await getMe();
  const agent = await getAgent(params.id);
  const initialMessages = await getHistory(params.id);

  return (
    <>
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
      {children}
    </>
  );
}
