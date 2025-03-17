import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Edge,
  Handle,
  Node,
  Position,
  useNodeConnections,
  useReactFlow,
} from "@xyflow/react";

import { PlusCircle, SplitIcon, ZapIcon } from "lucide-react";

import { PropsWithChildren, useCallback } from "react";

import { icons } from "@/app/(main)/[team]/workflows/nodes/icons";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ActionNames, NodeType, TriggerNames } from "@aleria/db";
import { actionsDef, triggersDef } from "@aleria/db/x";

import { Slot } from "@radix-ui/react-slot";
import { nanoid } from "nanoid";

export const baseNodeClassname =
  "bg-muted/50 relative flex flex-col justify-center rounded-xl py-1.5 w-56";

export function TriggerMenu({
  addTrigger,
  children,
}: PropsWithChildren<{
  className?: string;
  addTrigger: (type: string) => void;
}>) {
  return (
    <DropdownMenu modal={true}>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent className="max-h-96 overflow-y-auto">
        {Object.entries(triggersDef).map(([name, def]) => (
          <DropdownMenuItem key={name} onClick={() => addTrigger(name)}>
            <Slot className="mr-1 size-5 shrink-0">
              {icons[name as TriggerNames]}
            </Slot>{" "}
            {name}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ActionMenu({
  addNode,
  children,
}: PropsWithChildren<{
  addNode: (type: string) => void;
}>) {
  return (
    <DropdownMenu modal={true}>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent className="max-h-96 overflow-y-auto">
        <DropdownMenuItem onClick={() => addNode("decide")}>
          <Slot className="mr-1 size-5 shrink-0 rotate-90">
            <SplitIcon />
          </Slot>{" "}
          decide
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        {Object.entries(actionsDef).map(([name, def]) => (
          <DropdownMenuItem key={name} onClick={() => addNode(name)}>
            <Slot className="mr-1 size-5 shrink-0">
              {icons[name as ActionNames]}
            </Slot>{" "}
            {name}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function BaseNode({
  children,
  id,
  type,
}: PropsWithChildren<{ id: string; type: NodeType }>) {
  const { addNodes, addEdges, getNode } = useReactFlow();
  const node = getNode(id);

  if (!node) {
    return null;
  }

  const { position, parentId } = node;

  const sources = useNodeConnections({
    handleType: "source",
    id,
  });

  const targets = useNodeConnections({
    handleType: "target",
    id,
  });

  const addNode = useCallback(
    (type: string) => {
      const nodeId = nanoid(10);

      const newNode: Node = {
        id: nodeId,
        type,
        position: { x: position.x + 280, y: position.y },
        parentId,
        expandParent: false,
        data: {},
      };

      const newEdge: Edge = {
        id: nanoid(10),
        source: id,
        target: nodeId,
      };

      addEdges(newEdge);
      addNodes(newNode);
    },
    [node],
  );

  const addTrigger = useCallback(
    (type: string) => {
      const nodeId = nanoid(10);

      const newNode: Node = {
        id: nodeId,
        type,
        position: { x: position.x - 300, y: position.y },
        parentId,
        expandParent: false,
        data: {},
      };

      const newEdge: Edge = {
        id: nanoid(10),
        source: nodeId,
        target: id,
      };

      addEdges(newEdge);
      addNodes(newNode);
    },
    [node],
  );

  const addBranch = useCallback(() => {
    const nodeId = nanoid(10);

    const newNode: Node = {
      id: nodeId,
      type: "branch",
      position: {
        x: position.x + 280,
        y: position.y - 100,
      },
      parentId,
      expandParent: false,
      data: {},
    };

    const newEdge: Edge = {
      id: nanoid(10),
      source: id,
      target: nodeId,
    };

    addEdges(newEdge);
    addNodes(newNode);
  }, []);

  return (
    <div className="relative">
      {type !== "trigger" && (
        <Handle id="a" type="target" position={Position.Left} />
      )}

      {children}
      <Handle type="source" id="b" position={Position.Right} />

      {type === "action" && (
        <TriggerMenu addTrigger={addTrigger}>
          <Button
            variant="ghost"
            className={cn(
              "invisible absolute -left-12 top-1/2 h-8 w-8 -translate-y-4 rounded-full",
              node.selected && targets.length < 1 && "visible",
            )}
            size="icon"
            disabled={targets.length >= 1}
          >
            <ZapIcon size={18} />
          </Button>
        </TriggerMenu>
      )}

      <ActionMenu addNode={addNode}>
        <Button
          variant="ghost"
          className={cn(
            "invisible absolute -right-10 top-1/2 h-8 w-8 -translate-y-4 rounded-full",
            node.selected && sources.length < 1 && "visible",
          )}
          disabled={sources.length >= 1}
          size="icon"
        >
          <PlusCircle size={18} />
        </Button>
      </ActionMenu>

      {type === "decide" && (
        <Button
          variant="ghost"
          className={cn(
            "invisible absolute -right-10 top-1/2 h-8 w-8 -translate-y-4 rounded-full",
            node.selected && "visible",
          )}
          size="icon"
          onClick={addBranch}
        >
          <PlusCircle size={18} />
        </Button>
      )}
    </div>
  );
}
