import { BaseNode } from "@/app/(main)/[team]/workflows/nodes/base-node";
import { AutoTextarea } from "@/components/chat/auto-textarea";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Slot } from "@radix-ui/react-slot";
import { Node, useReactFlow } from "@xyflow/react";
import { CornerDownRightIcon, PlusCircle } from "lucide-react";
import { memo } from "react";

export const branch = memo(function Node(props: Node<{ condition: string }>) {
  const { data, id, selected, position, parentId } = props;
  const { updateNodeData, addEdges, addNodes } = useReactFlow();

  return (
    <BaseNode type="branch" id={id}>
      <div
        className={cn(
          "relative flex w-56 flex-col justify-center rounded-xl border py-1.5",
        )}
      >
        <h2 className="flex w-full items-center gap-1.5 px-3 text-base">
          <Slot className="size-5 shrink-0">
            <CornerDownRightIcon />
          </Slot>

          <AutoTextarea
            required
            name="condition"
            className="w-full rounded-md bg-transparent text-xs font-normal focus-visible:ring-transparent md:min-h-[50px]"
            value={data?.condition}
            onChange={(e) => updateNodeData(id, { condition: e.target.value })}
            placeholder="condition"
            rows={3}
            rowLimit={10}
          />
        </h2>

        <Button
          variant="ghost"
          className={cn(
            "invisible absolute -right-10 top-1/2 h-8 w-8 -translate-y-4 rounded-full",
            selected && "visible",
          )}
          size="icon"
        >
          <PlusCircle size={18} />
        </Button>
      </div>
    </BaseNode>
  );
});
