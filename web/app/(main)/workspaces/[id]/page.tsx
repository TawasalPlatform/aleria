import { Workspace } from "@/app/(main)/workspaces/[id]/workspace";
import WorkspaceResult from "@/app/(main)/workspaces/result";
import { getChat, getMe } from "@/app/actions";
import {
  getChatDocs,
  getChatMessages,
  getStrategy,
  getWorkspace,
} from "@aleria/db";

export default async function WorkspacePage({
  params: { id: workspaceId },
}: {
  params: { id: string };
}) {
  const workspace = await getWorkspace(workspaceId);
  const strategy = await getStrategy(workspace?.strategyId);

  if (workspace?.result) {
    return <WorkspaceResult workspace={workspace} />;
  }

  const sources = await getChatDocs(workspaceId);
  const chat = await getChat(workspaceId);
  const messages = await getChatMessages(workspaceId);
  const user = await getMe();

  return (
    workspace &&
    chat && (
      <Workspace
        chat={chat}
        user={user}
        messages={messages}
        workspace={workspace}
        sources={sources}
        strategy={strategy?.steps}
      />
    )
  );
}
