import { PropsWithChildren } from "react";

import { getMe, getWorkspacesList } from "@/app/actions";
import { Header } from "@/components/header";

export default async function MainLayout({ children }: PropsWithChildren) {
  const user = await getMe();
  const workspaces = await getWorkspacesList();
  // const chats = await getChatsWithoutWorkspaces();

  return (
    <div className="bg-background flex min-h-screen flex-col justify-between px-0">
      <Header user={user} workspaces={workspaces} />
      {children}
    </div>
  );
}
