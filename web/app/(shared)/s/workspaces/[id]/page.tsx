import { redirect } from "next/navigation";

export default async function RedirectToWorkflowFromWorkspace({
  params: { id: workflowId },
}: {
  params: { id: string };
}) {
  redirect(`/s/workflows/${workflowId}`);

  return null;
}
