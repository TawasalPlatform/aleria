import { BaseNode } from "@/app/(main)/[team]/workflows/nodes/base-node";
import { cn } from "@/lib/utils";
import { Slot } from "@radix-ui/react-slot";
import { Handle, Node, Position, useReactFlow } from "@xyflow/react";
import { Split } from "lucide-react";
import { memo } from "react";

export const decide = memo(function Node({
  data,
  id,
  selected,
  parentId,
}: Node<{ name: string }>) {
  const { updateNodeData } = useReactFlow();

  return (
    <BaseNode type="decide" id={id}>
      <div
        className={cn(
          "bg-muted/50 relative flex w-56 flex-col justify-center rounded-xl py-1.5",
        )}
      >
        <Handle
          type="target"
          position={Position.Left}
          className="absolute top-0"
        />
        <h2 className="flex w-full items-center gap-1.5 px-3 text-base">
          <Slot className="size-5 shrink-0 rotate-90">
            <Split />
          </Slot>
          <input
            onChange={(e) => updateNodeData(id, { name: e.target.value })}
            className="font-semibold ring-0 focus:outline-none focus:ring-0 focus-visible:ring-0 focus-visible:ring-transparent focus-visible:ring-offset-0"
            defaultValue={data?.name || "decide"}
          />
        </h2>

        <Handle
          type="source"
          position={Position.Right}
          className="absolute top-0"
        />
      </div>
    </BaseNode>
  );
});
