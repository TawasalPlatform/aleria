import { publishWorkflow } from "@/app/(main)/workflows/actions";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";

export const handleCopyClick = async (
  type: "public" | "join",
  workflowId: string,
) => {
  const port = window.location.port ? `:${window.location.port}` : "";
  const joinLink = `${window.location.protocol}//${window.location.hostname}${port}${type === "public" ? "/s" : ""}/workflows/${workflowId}${type === "join" ? "/join" : ""}`;
  copyToClipboard(joinLink);
  await publishWorkflow(workflowId);
  toast.success("Link copied!");
};
