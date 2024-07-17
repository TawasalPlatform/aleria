import { Workspace } from "@/app/(main)/workspaces/[id]/workspace";
import { getWorkspace } from "@/app/(main)/workspaces/actions";
import logger from "@/lib/logger";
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

  logger.log("load workspace", { id: params.id });

  if (workspace)
    return (
      <Workspace workspace={workspace} sources={wsDocs}>
        {children}
      </Workspace>
    );

  return null;
}
