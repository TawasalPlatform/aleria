import { getMe } from "@/app/actions";
import { getStrategiesList, getWorkspacesWithChatList } from "../actions";
import { Templates } from "./templates";

export default async function WorkspacesPage() {
  const user = await getMe();
  const templates = await getStrategiesList(user.id);
  const workspaces = await getWorkspacesWithChatList(user.id);

  return <Templates templates={templates} workspaces={workspaces} />;
}
