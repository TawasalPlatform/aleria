import { Workspace } from "@/app/(main)/workspaces/[id]/workspace";
import { getWorkspace, getWsDocs } from "@aleria/db";
import { PropsWithChildren } from "react";

export default async function SharedWorkspaceLayout({
  params: { id: workspaceId },
  children,
}: PropsWithChildren<{
  params: { id: string };
}>) {
  const workspace = await getWorkspace(workspaceId);
  const wsDocs = await getWsDocs(workspaceId);

  return (
    workspace && (
      <Workspace workspace={workspace} sources={wsDocs}>
        {children}
      </Workspace>
    )
  );
}
