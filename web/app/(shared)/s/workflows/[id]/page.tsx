import { MessageBox } from "@/app/(main)/workflows/[id]/message-box";
import WorkflowBanner from "@/components/banners/workflow";
import { getWorkflow } from "@aleria/db";
import { redirect } from "next/navigation";

export default async function SharedWorkflowPage({
  params: { id: workflowId },
  searchParams,
}: {
  params: { id: string };
  searchParams: { theme?: string; zen?: string };
}) {
  const workflow = await getWorkflow(workflowId);
  const zen = searchParams.zen === "true";

  if (!workflow?.public) {
    redirect("/");
  }

  return (
    <main className="px-4 pb-12 pt-6">
      <section className="mb-6 flex basis-3/5 flex-col items-center">
        <MessageBox
          content={workflow.result || ""}
          className="prose !dark:prose-invert dark:prose-invert max-w-[900px]"
        />
      </section>
      {!zen && <WorkflowBanner />}
    </main>
  );
}
