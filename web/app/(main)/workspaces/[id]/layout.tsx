import { Workspace } from "@/app/(main)/workspaces/[id]/workspace";
import { getWorkspace } from "@/app/(main)/workspaces/actions";
import { getWsDocs } from "@aleria/db";
import { PropsWithChildren } from "react";

export default async function WorkspaceLayout({
  params,
  children,
}: PropsWithChildren<{
  params: { id: string };
}>) {
  const workspace = await getWorkspace(params.id);

  const wsDocs = await getWsDocs(params.id);

  return (
    workspace && (
      <Workspace workspace={workspace} sources={wsDocs}>
        {children}
      </Workspace>
    )
  );
}
