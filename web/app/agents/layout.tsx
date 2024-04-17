import { Sidebar } from "@/components/sidebar/sidebar";
import { PropsWithChildren } from "react";

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";

import { getAgentsList } from "@/app/actions";
import { auth } from "@/auth";

export default async function AgentsLayout({ children }: PropsWithChildren) {
  const agents = await getAgentsList();
  const user = (await auth())?.user;

  return (
    <ResizablePanelGroup direction="horizontal">
      <ResizablePanel
        className="h-dvh absolute md:static bg-card top-0 bottom-0 right-0 left-0"
        defaultSize={15}
        minSize={15}
      >
        <Sidebar agents={agents} email={user.email} />
      </ResizablePanel>

      <ResizableHandle />

      {children}
    </ResizablePanelGroup>
  );
}
