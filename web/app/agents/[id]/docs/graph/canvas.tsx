"use client";

import { Edge, Node, Position, ReactFlow } from "@xyflow/react";

import dagre from "dagre";
import { useMemo } from "react";

import CustomNode from "@/app/agents/[id]/docs/graph/node";

const dagreGraph = new dagre.graphlib.Graph();
dagreGraph.setDefaultEdgeLabel(() => ({}));

const nodeWidth = 600;
const nodeHeight = 250;

export const LayoutFlow = ({
  nodes,
  edges,
  direction = "LR",
}: {
  nodes: Node[];
  edges: Edge[];
  direction?: string;
}) => {
  const nodeTypes = useMemo(
    () => ({
      customNode: CustomNode,
    }),
    [],
  );

  const isHorizontal = direction === "LR";
  dagreGraph.setGraph({ rankdir: direction });

  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  nodes.forEach((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    node.targetPosition = isHorizontal ? Position.Left : Position.Top;
    node.sourcePosition = isHorizontal ? Position.Right : Position.Bottom;

    // We are shifting the dagre node position (anchor=center center) to the top left
    // so it matches the React Flow node anchor point (top left).
    node.position = {
      x: nodeWithPosition.x - nodeWidth / 2,
      y: nodeWithPosition.y - nodeHeight / 2,
    };

    return node;
  });

  return (
    <ReactFlow
      nodeTypes={nodeTypes}
      defaultNodes={nodes}
      defaultEdges={edges}
      fitView
      minZoom={0.1}
      nodesDraggable
    />
  );
};

export default LayoutFlow;
