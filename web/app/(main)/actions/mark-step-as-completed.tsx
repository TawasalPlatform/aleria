import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { useSocket } from "@/lib/socket/client";
import { Check } from "lucide-react";

type Params = {
  id: string;
};

type Result = {
  completed: boolean;
  id: string;
  name: string;
}[];

export function MarkStepAsCompleted({
  result,
  params,
  id,
  chatId,
}: {
  result: Result;
  params: Params;
  id: string;
  chatId: string;
}) {
  const { socket } = useSocket();
  const step = result?.findLast(({ completed }) => completed);

  return (
    <Card className="bg-background w-full border-none shadow-none md:max-w-[655px]">
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-4 pl-3 pr-0 pt-0 align-middle">
        <CardTitle className="text-primary line-clamp-1 flex items-center gap-1 truncate">
          <Check /> {step?.name}
        </CardTitle>
        <Button
          onClick={() => {
            socket?.emit("stop_stream", { chatId });
            step?.id &&
              socket?.emit("workspace_revert", {
                stepId: step.id,
                workspaceId: chatId,
                messageId: id,
              });
          }}
          variant="outline"
          size="sm"
        >
          revert step
        </Button>
      </CardHeader>
    </Card>
  );
}
