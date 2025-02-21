import { getMe } from "@/app/actions";
import { getStrategiesList, getWorkflowsWithChatList } from "../actions";
import { Templates } from "./templates";

export default async function TemplatesPage() {
  const user = await getMe();
  const templates = await getStrategiesList(user.id);
  const workflows = await getWorkflowsWithChatList(user.id);

  return <Templates templates={templates} workflows={workflows} />;
}
