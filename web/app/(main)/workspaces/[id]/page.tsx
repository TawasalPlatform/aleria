import { getTeam } from "@/app/(main)/teams/data";
import { Workspace } from "@/app/(main)/workspaces/[id]/workspace";
import WorkspaceResult from "@/app/(main)/workspaces/result";
import { getChat, getMe, getWorkspacesList } from "@/app/actions";
import {
  getChatDocs,
  getChatMessages,
  getChats,
  getWorkspace,
} from "@aleria/db";
import { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const chat = await getChat(params.id);

  return {
    title: `${chat.name} @ aleria`,
  };
}

export default async function WorkspacePage({
  params: { id: workspaceId },
}: {
  params: { id: string };
}) {
  const workspace = await getWorkspace(workspaceId);
  const user = await getMe();

  if (workspace?.result) {
    return <WorkspaceResult workspace={workspace} user={user} />;
  }

  const sources = await getChatDocs(workspaceId);
  const chat = await getChat(workspaceId);
  const messages = await getChatMessages(workspaceId);

  const chatList = await getChats(user.id);
  const workspaces = await getWorkspacesList();

  const team = await getTeam();

  return (
    workspace &&
    chat && (
      <Workspace
        chat={chat}
        user={user}
        messages={messages}
        workspace={workspace}
        sources={sources}
        chatList={chatList}
        workspaces={workspaces}
        members={team?.users}
      />
    )
  );
}
