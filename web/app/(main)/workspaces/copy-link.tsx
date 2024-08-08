import { publishWorkspace } from "@/app/(main)/workspaces/actions";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";

export const handleCopyClick = async (
  type: "public" | "join",
  workspaceId: string,
) => {
  const port = window.location.port ? `:${window.location.port}` : "";
  const joinLink = `${window.location.protocol}//${window.location.hostname}${port}${type === "public" ? "/s" : ""}/workspaces/${workspaceId}${type === "join" ? "/join" : ""}`;
  copyToClipboard(joinLink);
  await publishWorkspace(workspaceId);
  toast.success("Link copied!");
};
