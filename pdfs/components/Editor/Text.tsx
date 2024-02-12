import { ContentNode, ElementType } from "@/components/Editor/types";
import React from "react";

export const isText = (
  node: ContentNode<any>,
): node is ContentNode<ElementType> => node.content?.type === "text";

export const Text = (props: { node?: ContentNode<ElementType> }) => {
  return (
    <p {...props} className="m-2">
      {props.node?.content?.value}
    </p>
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
