import { Result } from "@/app/(main)/workspaces/[id]/result";
import { db, workspaces } from "@aleria/db";
import { eq } from "drizzle-orm";

export default async function Workspace({
  params: { agentId, id: workspaceId },
}: {
  params: { agentId: string; id: string };
}) {
  const workspace = await db.query.workspaces.findFirst({
    where: eq(workspaces.id, workspaceId),
  });

  return workspace && <Result workspace={workspace} />;
}
