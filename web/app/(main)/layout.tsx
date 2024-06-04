import { PropsWithChildren } from "react";

import { getAgentsList } from "@/app/actions";
import { auth } from "@/auth";
import { Sidebar } from "@/components/sidebar";

export default async function AgentsLayout({ children }: PropsWithChildren) {
  const user = (await auth())?.user;

  const agents = await getAgentsList();

  return (
    <>
      {agents && (
        <div className="h-dvh absolute md:static w-full md:max-w-64 bg-background top-0 bottom-0 right-0 left-0">
          <Sidebar agents={agents} user={user} />
        </div>
      )}

      {children}
    </>
  );
}
