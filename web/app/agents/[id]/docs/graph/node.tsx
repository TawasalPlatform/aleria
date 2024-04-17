import "@xyflow/react/dist/style.css";

import { useRunDetails } from "@trigger.dev/react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { docs } from "@aleria/drizzle";
import { Handle, NodeProps, Position } from "@xyflow/react";

import { cn } from "@/lib/utils";

import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function CustomNode({ data }: NodeProps) {
  const doc = data as typeof docs.$inferSelect;

  const {
    data: runData,
    isLoading: runIsLoading,
    isError: runIsError,
  } = useRunDetails(doc?.runId ?? undefined);

  const isSuccess = runData?.status === "SUCCESS";

  const isLoading =
    runIsLoading ||
    runData?.status === "PENDING" ||
    runData?.status === "QUEUED" ||
    runData?.status === "STARTED" ||
    runData?.status === "WAITING_TO_CONTINUE" ||
    runData?.status === "WAITING_TO_EXECUTE" ||
    runData?.status === "EXECUTING";

  const isError =
    runIsError ||
    runData?.status === "FAILURE" ||
    runData?.status === "CANCELED" ||
    runData?.status === "TIMED_OUT";

  const className = cn(
    !isSuccess && isLoading && "text-orange-500 animate-pulse",
    !isSuccess && isError && "text-red-500",
    isSuccess && "text-green-500",
  );

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{doc.description}</CardTitle>
      </CardHeader>
      {!isError && (
        <CardContent>
          <Markdown remarkPlugins={[remarkGfm]}>{doc.summary}</Markdown>
        </CardContent>
      )}
      {/* {isError && (
        <CardContent className="text-destructive">
          {isError && JSON.stringify(runData?.output, null, 2)}
        </CardContent>
      )} */}
      <Handle
        type="target"
        position={Position.Left}
        className="w-16 !bg-teal-500"
      />
      <Handle
        type="source"
        position={Position.Right}
        className="w-16 !bg-teal-500"
      />
    </Card>
  );
}
