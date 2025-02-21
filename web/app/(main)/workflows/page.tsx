import { getMe } from "@/app/actions";
import { getWorkflowsWithChatList } from "./actions";
import { Workflows } from "./workflows";

export default async function WorkflowsPage() {
  const user = await getMe();
  const workflows = await getWorkflowsWithChatList(user.id);

  return <Workflows user={user} workflows={workflows} />;
}
