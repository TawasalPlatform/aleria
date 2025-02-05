import { MessageBox } from "@/app/(main)/workspaces/[id]/message-box";
import WorkspaceBanner from "@/components/banners/workspace";
import { getWorkspace } from "@aleria/db";
import { redirect } from "next/navigation";

export default async function SharedWorkspacePage({
  params: { id: workspaceId },
  searchParams,
}: {
  params: { id: string };
  searchParams: { theme?: string; zen?: string };
}) {
  const workspace = await getWorkspace(workspaceId);
  const zen = searchParams.zen === "true";

  if (!workspace?.public) {
    redirect("/");
  }

  return (
    <main className="px-4 pb-12 pt-6">
      <section className="mb-6 flex basis-3/5 flex-col items-center">
        <MessageBox
          content={workspace.result || ""}
          className="prose !dark:prose-invert dark:prose-invert max-w-[900px]"
        />
      </section>
      {!zen && <WorkspaceBanner />}
    </main>
  );
}
