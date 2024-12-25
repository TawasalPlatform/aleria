"use client";

import * as components from "@/app/(main)/fluid";
import { Input } from "@/components/chat/input";
import { extractResponseWithoutActions } from "@/lib/extractJsonFields";
import { useSocket, useSocketOn } from "@/lib/socket/client";
import { cn } from "@/lib/utils";
import { ExtendedMessage, MessageChunk } from "@aleria/db";
import {
  Edge,
  Handle,
  MiniMap,
  Node,
  Position,
  ReactFlow,
  ReactFlowProvider,
  SelectionMode,
  useEdgesState,
  useNodesState,
  useReactFlow,
} from "@xyflow/react";
import { tree } from "d3-hierarchy";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Markdown from "react-markdown";
import { PluggableList } from "react-markdown/lib";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";

export const remarkPlugins = [
  remarkGfm,
  [remarkMath, { singleDollarTextMath: false }],
] as PluggableList;

export const rehypePlugins = [
  [rehypeKatex, { throwOnError: false, strict: "ignore" }],
] as PluggableList;

interface Data extends ExtendedMessage {
  index: number;
  data: any;
  [key: string]: unknown;
}

type CustomNode = Node<Data>;

interface LayoutOptions {
  direction?: string;
}

function getContentWithoutFunctionCall(content: string): string {
  const pattern = /<func[\s\S]*/;
  return content.replace(pattern, "");
}

const StreamingMessageNode = ({ data }: Data) => {
  const [content, setContent] = useState(data.content);
  const isEven = data.index % 2 === 0;

  useSocketOn(
    "message_stream-chunk",
    (chunk: MessageChunk) => {
      if (chunk.id === data.id) {
        const cleanedContent = getContentWithoutFunctionCall(chunk.acc);
        setContent(cleanedContent);
      }
    },
    [data.id],
  );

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
        <Markdown remarkPlugins={remarkPlugins} rehypePlugins={rehypePlugins}>
          {getContentWithoutFunctionCall(
            extractResponseWithoutActions(content || ""),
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
};

const RoleNode = ({ data }: Data) => {
  const isEven = data.index % 2 === 0;
  const Render = components[data.role as keyof typeof components];
  const json = JSON.parse(data.content || "{}");

  return (
    <>
      <Handle type="target" position={Position.Top} />
      <Render content={json} />
      <Handle type="source" position={Position.Bottom} id="a" />
    </>
  );
};

const g = tree<CustomNode>();

function getLayoutedElements(
  nodes: CustomNode[],
  edges: Edge[],
  options: LayoutOptions,
) {
  if (nodes.length === 0) return { nodes, edges };

  const layoutedNodes = nodes.map((node, index) => ({
    ...node,
    position: {
      x: node.data.role === "user" ? 0 : 10,
      y: index * 100,
    },
  }));

  return { nodes: layoutedNodes, edges };
}

// function getLayoutedElements(
//   nodes: CustomNode[],
//   edges: Edge[],
//   options: LayoutOptions,
// ) {
//   if (nodes.length === 0) return { nodes, edges };

//   const element = document.querySelector(`[data-id="${nodes[0].id}"]`);
//   if (!element) return { nodes, edges };

//   const { width, height } = element.getBoundingClientRect();
//   const hierarchy = stratify<CustomNode>()
//     .id((node) => node.id)
//     .parentId((node) => edges.find((edge) => edge.target === node.id)?.source);

//   const root = hierarchy(nodes);
//   const layout = g.nodeSize([width * 2, height * 2])(
//     root as HierarchyNode<CustomNode>,
//   );

//   return {
//     nodes: layout.descendants().map((node) => ({
//       ...node.data,
//       position: { x: node.x, y: node.y },
//     })),
//     edges,
//   };
// }

interface LayoutFlowProps {
  messages: ExtendedMessage[];
  chatId?: string;
  feed?: boolean;
}

function LayoutFlow({
  messages: initialMessages,
  chatId,
  feed,
}: LayoutFlowProps) {
  const [messages, setMessages] = useState<ExtendedMessage[]>(initialMessages);
  const [isStreaming, setStreaming] = useState(false);
  const { socket } = useSocket();
  const { fitView } = useReactFlow();
  const nodesRef = useRef<Node[]>([]);
  const edgesRef = useRef<Edge[]>([]);

  const initialNodes = useMemo(
    () =>
      messages.map((message, index) => ({
        id: message.id,
        type: message.role,
        position: { x: message.role === "user" ? 0 : 10, y: index * 100 },
        data: { ...message, index },
      })),
    [],
  );

  const initialEdges = useMemo(
    () =>
      messages.slice(0, -1).map((message, index) => ({
        id: `${message.id}-${messages[index + 1].id}`,
        source: message.id,
        target: messages[index + 1].id,
      })),
    [],
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  useEffect(() => {
    nodesRef.current = nodes;
    edgesRef.current = edges;
  }, [nodes, edges]);

  useEffect(() => {
    const newNodes = initialMessages.map((message, index) => ({
      id: message.id,
      type: message.role,
      position: { x: message.role === "user" ? 0 : 10, y: index * 100 },
      data: { ...message, index },
    }));

    const newEdges = initialMessages.slice(0, -1).map((message, index) => ({
      id: `${message.id}-${initialMessages[index + 1].id}`,
      source: message.id,
      target: initialMessages[index + 1].id,
    }));

    setMessages(initialMessages);
    setNodes(newNodes);
    setEdges(newEdges);
  }, [initialMessages, setNodes, setEdges]);

  const updateNodesAndEdges = useCallback(
    (updatedMessages: ExtendedMessage[]) => {
      const newNodes = updatedMessages.map((message, index) => ({
        id: message.id,
        type: message.role,
        position: { x: message.role === "user" ? 0 : 10, y: index * 100 },
        data: { ...message, index },
      }));

      const newEdges = updatedMessages.slice(0, -1).map((message, index) => ({
        id: `${message.id}-${updatedMessages[index + 1].id}`,
        source: message.id,
        target: updatedMessages[index + 1].id,
      }));

      //@ts-expect-error fix later
      setNodes((prevNodes) => {
        //@ts-expect-error fix later
        const layouted = getLayoutedElements(newNodes, newEdges, {}).nodes;
        return layouted.map((node) => ({
          ...node,
          position: {
            x: node.position.x,
            y: node.position.y,
          },
        }));
      });

      setEdges(newEdges);

      requestAnimationFrame(() => {
        fitView({ duration: 200 });
      });
    },
    [setNodes, setEdges, fitView],
  );

  useSocketOn(
    "message_new",
    (message) => {
      if (message.chatId === chatId || (feed && message.chatId === null)) {
        setMessages((prevMessages) => {
          const messageIndex = prevMessages.findIndex(
            (msg) => msg.id === message.id,
          );

          let updatedMessages;
          if (messageIndex > -1) {
            updatedMessages = [...prevMessages];
            updatedMessages[messageIndex] = message;
          } else {
            updatedMessages = [...prevMessages, message];
          }

          requestAnimationFrame(() => {
            updateNodesAndEdges(updatedMessages);
          });

          return updatedMessages;
        });
      }
    },
    [chatId, feed, updateNodesAndEdges],
  );

  const stop = useCallback(() => {
    socket?.emit("stop_stream", { chatId });
    setStreaming(false);
  }, [chatId, socket]);

  //todo: fix types
  const nodeTypes = useMemo<any>(
    () => ({
      assistant: StreamingMessageNode,
      user: StreamingMessageNode,
      reflection: StreamingMessageNode,
      ...Object.fromEntries(
        Object.keys(components).map((role) => [role, RoleNode]),
      ),
    }),
    [],
  );

  return (
    <>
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
      </ReactFlow>
      <Input chatId={chatId} isStreaming={isStreaming} stop={stop} />
    </>
  );
}

interface FlowProps {
  messages: ExtendedMessage[];
  chatId?: string;
  feed?: boolean;
}

export default function Flow({ messages, chatId, feed }: FlowProps) {
  return (
    <ReactFlowProvider>
      <LayoutFlow messages={messages} chatId={chatId} feed={feed} />
    </ReactFlowProvider>
  );
}
