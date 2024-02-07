import { ContentNode, ElementType } from "@/components/Editor/types";
import React from "react";

export const isImage = (
  node: ContentNode<any>,
): node is ContentNode<ElementType> => node.content.type === "image";

export const Image = (props: { node: ContentNode<ElementType> }) => {
  return <img className="m-2" src={props.node.content.value}></img>;
};
