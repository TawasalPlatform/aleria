import { ContentNode, ElementType } from "@/components/Editor/types";
import React from "react";
import Markdown from "react-markdown";

export const isText = (
  node: ContentNode<any>,
): node is ContentNode<ElementType> => node.content?.type === "text";

export const Text = (props: { node?: ContentNode<ElementType> }) => {
  return (
    <Markdown className="prose prose-slate prose-sm dark:prose-invert">
      {props.node?.content?.value}
    </Markdown>
  );
};

export const isHeading = (
  node: ContentNode<any>,
): node is ContentNode<ElementType> => node.content?.type === "heading";

export const Heading = (props: { node?: ContentNode<ElementType> }) => {
  return (
    <h1 {...props} className="m-2 text-2xl font-semibold">
      {props.node?.content?.value}
    </h1>
  );
};
