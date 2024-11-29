"use client";

import * as components from "@/app/(main)/fluid";
import { Input } from "@/components/chat/input";
import { extractResponseWithoutActions } from "@/lib/extractJsonFields";
import { cn } from "@/lib/utils";
import { Message } from "@aleria/db";
import {
  Handle,
  MiniMap,
  Node,
  Position,
  // Background, BackgroundVariant,
  ReactFlow,
  ReactFlowProvider,
  SelectionMode,
  useEdgesState,
  useNodesState,
  useReactFlow,
} from "@xyflow/react";
import { stratify, tree } from "d3-hierarchy";
import { useCallback, useMemo } from "react";
import Markdown from "react-markdown";
import { PluggableList } from "react-markdown/lib";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";

export const remarkPlugins = [
  remarkGfm,
  // remarkCitePlugin,
  [remarkMath, { singleDollarTextMath: false }],
] as PluggableList;

export const rehypePlugins = [
  [rehypeKatex, { throwOnError: false, strict: "ignore" }],
] as PluggableList;

function getContentWithoutFunctionCall(content: string) {
  const pattern = /<func[\s\S]*/;

  return content.replace(pattern, "");
}

function MessageNode({ data }: { data: Message & { index: number } }) {
  const isEven = data.index % 2 === 0;

  return (
    <>
      <Handle
        type="target"
        position={isEven ? Position.Left : Position.Right}
      />
      <div
        className={cn(
          "prose prose-slate dark:prose-invert bg-muted/50 flex w-max max-w-[90vw] flex-col overflow-x-auto rounded-3xl px-3 py-2 md:max-w-[655px]",
          data.role === "user" && "bg-primary text-primary-foreground",
        )}
      >
        <Markdown
          remarkPlugins={remarkPlugins}
          rehypePlugins={rehypePlugins}
          // components={mdComponents}
        >
          {getContentWithoutFunctionCall(
            extractResponseWithoutActions(data.content || ""),
          ).trim()}
        </Markdown>
      </div>
      <Handle
        type="source"
        position={isEven ? Position.Right : Position.Left}
        id="a"
      />
    </>
  );
}

const g = tree();

// @ts-expect-error i dont care will fix later
const getLayoutedElements = (nodes, edges, options) => {
  if (nodes.length === 0) return { nodes, edges };

  // @ts-expect-error i dont care will fix later
  const { width, height } = document
    .querySelector(`[data-id="${nodes[0].id}"]`)
    .getBoundingClientRect();
  const hierarchy = stratify()
    // @ts-expect-error i dont care will fix later
    .id((node) => node.id)
    // @ts-expect-error i dont care will fix later
    .parentId((node) => edges.find((edge) => edge.target === node.id)?.source);
  const root = hierarchy(nodes);
  const layout = g.nodeSize([width * 2, height * 2])(root);

  return {
    nodes: layout
      .descendants()
      // @ts-expect-error i dont care will fix later
      .map((node) => ({ ...node.data, position: { x: node.x, y: node.y } })),
    edges,
  };
};

function LayoutFlow({ messages }: { messages: Message[] }) {
  const { fitView } = useReactFlow();
  const initialNodes = messages.map((message, index) => ({
    id: message.id,
    type: message.role,
    position: { x: message.role === "user" ? 0 : 10, y: index * 100 },
    data: { ...message, index },
  })) as Node[];

  // @ts-expect-error i dont care will fix later
  const ids = messages.reduce((acc, curr) => [...acc, curr.id], []);

  // @ts-expect-error i dont care will fix later
  const initialEdges = ids.map((id, index) => ({
    // @ts-expect-error i dont care will fix later
    id: `${id}+${ids[index + 1]}`,
    source: id,
    // @ts-expect-error i dont care will fix later
    target: ids[index + 1],
  }));

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onLayout = useCallback(
    // @ts-expect-error i dont care will fix later
    (direction) => {
      const { nodes: layoutedNodes, edges: layoutedEdges } =
        getLayoutedElements(nodes, edges, {
          direction,
        });

      setNodes([...layoutedNodes]);
      setEdges([...layoutedEdges]);

      window.requestAnimationFrame(() => {
        fitView();
      });
    },
    [nodes, edges],
  );

  function RoleToComponent({ data }: { data: Message }) {
    // @ts-expect-error i dont care will fix later
    const isEven = data.index % 2 === 0;
    // @ts-expect-error i dont care will fix later
    const Render = components[data.role];
    // @ts-expect-error i dont care will fix later
    const json = JSON.parse(data.content);

    return (
      <>
        <Handle type="target" position={Position.Top} />

        <Render content={json} />

        <Handle type="source" position={Position.Bottom} id="a" />
      </>
    );
  }

  const roles = Object.keys(components);

  const nodeTypes = useMemo(
    () => ({
      assistant: MessageNode,
      user: MessageNode,
      ...roles.reduce(
        (acc, curr) => ({
          ...acc,
          [curr]: RoleToComponent,
        }),
        {},
      ),
    }),
    [],
  );

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      fitView
      nodeTypes={nodeTypes}
      panOnScroll
      selectionOnDrag
      panOnDrag={[1, 2]}
      minZoom={0}
      selectionMode={SelectionMode.Partial}
    >
      <MiniMap nodeStrokeWidth={3} zoomable pannable />
      {/* <Background variant={BackgroundVariant.Lines} /> */}
    </ReactFlow>
  );
}

export default function Flow({
  messages,
  chatId,
}: {
  messages: Message[];
  chatId: string;
}) {
  return (
    <ReactFlowProvider>
      <LayoutFlow messages={messages} />

      {/* @ts-expect-error i dont care will fix later */}
      <Input chatId={chatId} />
    </ReactFlowProvider>
  );
}
