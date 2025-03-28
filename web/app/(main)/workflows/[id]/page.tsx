import { Workflow } from "@/app/(main)/workflows/[id]/workflow";
import WorkflowResult from "@/app/(main)/workflows/result";
import { getChat, getMe } from "@/app/actions";
import { getChatDocs, getChatMessages, getWorkflow } from "@aleria/db";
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

export default async function WorkflowPage({
  params: { id: workflowId },
}: {
  params: { id: string };
}) {
  const workflow = await getWorkflow(workflowId);
  const user = await getMe();

  if (workflow?.result) {
    return <WorkflowResult workflow={workflow} user={user} />;
  }

  const sources = await getChatDocs(workflowId);
  const chat = await getChat(workflowId);
  const messages = await getChatMessages(workflowId);

  return (
    workflow &&
    chat && (
      <Workflow
        chat={chat}
        user={user}
        messages={messages}
        workflow={workflow}
        sources={sources}
      />
    )
  );
}
