import { PropsWithChildren } from "react";

import {
  getAgentsWithoutWorkspaces,
  getMe,
  getWorkspacesList,
} from "@/app/actions";
import { Header } from "@/components/header";

export default async function AgentsLayout({ children }: PropsWithChildren) {
  const user = await getMe();
  const workspaces = await getWorkspacesList();
  const agents = await getAgentsWithoutWorkspaces();

  return (
    <div className="bg-background flex min-h-screen flex-col justify-between px-0">
      <Header agents={agents} user={user} workspaces={workspaces} />
      {children}
    </div>
  );
}
