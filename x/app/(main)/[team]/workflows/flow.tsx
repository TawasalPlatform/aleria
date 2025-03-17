"use client";

import { WindIcon } from "lucide-react";

import { save } from "@/app/(main)/[team]/workflows/actions";
import { Bar } from "@/app/(main)/[team]/workflows/bar";
import { DnDProvider, useDnD } from "@/app/(main)/[team]/workflows/dnd-context";
import { actions } from "@/app/(main)/[team]/workflows/nodes/actions";
import { ai_flow } from "@/app/(main)/[team]/workflows/nodes/ai-flow";
import { decide } from "@/app/(main)/[team]/workflows/nodes/decide";

import { triggers } from "@/app/(main)/[team]/workflows/nodes/triggers";
import { Button } from "@/components/ui/button";

import {
  Connection,
  Edge,
  Node,
  Panel,
  ReactFlow,
  ReactFlowProvider,
  SelectionMode,
  addEdge,
  useEdgesState,
  useNodesState,
  useReactFlow,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { branch } from "@/app/(main)/[team]/workflows/nodes/branch";
import { debounce } from "lodash";
import { nanoid } from "nanoid";
import { useCallback, useEffect, useRef } from "react";

const proOptions = { hideAttribution: true };

export const nodeTypes = {
  ...triggers,
  ...actions,
  ai_flow,
  decide,
  branch,
  //fixme any
} as any;

function DnDFlow({ init }: { init: { edges: Edge[]; nodes: Node[] } }) {
  const reactFlowWrapper = useRef(null);

  const [nodes, setNodes, onNodesChange] = useNodesState(init.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(init.edges);

  const { screenToFlowPosition, setCenter } = useReactFlow();

  const [type] = useDnD();

  useEffect(() => {
    const debouncedSave = debounce(async () => {
      console.log("saving", { nodes, edges });

      //fixme any
      await save({ nodes, edges } as any);
    }, 500);

    if (nodes.length > 0 || edges.length > 0) {
      debouncedSave();
    }

    return () => {
      debouncedSave.cancel();
    };
  }, [nodes, edges]);

  const onConnect = useCallback(
    (connection: Connection) =>
      setEdges((eds) => addEdge({ ...connection }, eds)),
    [],
  );

  const onDrop = useCallback(
    async (event: any) => {
      event.preventDefault();

      if (!type || typeof type !== "string") {
        return;
      }

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode: Node = {
        id: nanoid(10),
        type,
        position,
        data: {},
        ...(type === "ai_flow" && {
          dragHandle: ".drag-custom",
          data: { name: "new workflow" },
        }),
      };

      setNodes((nds) => nds.concat(newNode));

      setCenter(position.x + 200, position.y + 100, {
        duration: 500,
        zoom: 1.8,
      });
    },
    [screenToFlowPosition, setNodes, type],
  );

  const onDragOver = useCallback((event: any) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  return (
    <div className="flex h-full grow">
      <div
        className="h-[calc(100vh-40px)] w-screen grow"
        ref={reactFlowWrapper}
      >
        <ReactFlow
          proOptions={proOptions}
          nodes={nodes}
          edges={edges}
          onConnect={onConnect}
          onDragOver={onDragOver}
          onDrop={onDrop}
          onEdgesChange={onEdgesChange}
          onNodesChange={onNodesChange}
          nodeTypes={nodeTypes}
          fitView
          panOnScroll
          selectionOnDrag
          snapToGrid
          panOnDrag={[1, 2]}
          minZoom={0}
          selectionMode={SelectionMode.Partial}
        >
          <Panel position="top-right" className="flex gap-2">
            <Button
              onClick={() => {
                setNodes([]);
                setEdges([]);
              }}
              variant="outline"
              className="text-primary invisible hover:visible"
            >
              <WindIcon size={18} className="mr-1" /> delete all
            </Button>
          </Panel>
        </ReactFlow>
      </div>
      <Bar />
    </div>
  );
}

export function Flow({ init }: { init: { edges: Edge[]; nodes: Node[] } }) {
  return (
    <ReactFlowProvider>
      <DnDProvider>
        <DnDFlow init={init} />
      </DnDProvider>
    </ReactFlowProvider>
  );
}
