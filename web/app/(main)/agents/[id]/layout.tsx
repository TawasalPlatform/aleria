import { PropsWithChildren } from "react";

import { getAgent, getHistory } from "@/app/actions";
import { auth } from "@/auth";
import { Chat } from "@/components/chat";

export default async function ChatLayout({
  children,
  params,
}: PropsWithChildren<{ params: { id: string } }>) {
  const user = (await auth())?.user;
  const agent = await getAgent(params.id);
  const initialMessages = await getHistory(params.id);

  return (
    <>
      <div className="pwa:h-screen h-dvh sm:h-full sm:overflow-scroll grow absolute bg-background md:static z-40 md:z-0 top-0 bottom-0 right-0 left-0">
        {agent && (
          <Chat
            id={agent.id}
            agent={agent}
            user={user}
            initialMessages={initialMessages}
          />
        )}
      </div>

      {children}
    </>
  );
}
