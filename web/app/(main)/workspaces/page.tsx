import { getMe } from "@/app/actions";
import { getWorkspacesWithChatList } from "./actions";
import { Workspaces } from "./workspaces";

export default async function WorkspacesPage() {
  const user = await getMe();
  const workspaces = await getWorkspacesWithChatList(user.id);

  return <Workspaces user={user} workspaces={workspaces} />;
}
