import { ContentNode, ElementType } from "@/components/Editor/types";
import React from "react";

export const isText = (
  node: ContentNode<any>,
): node is ContentNode<ElementType> => node.content?.type === "text";

export const Text = (props: { node?: ContentNode<ElementType> }) => {
  return (
    <div {...props} className="m-2">
      {props.node?.content?.value}
    </div>
  );
};
