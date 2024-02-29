import { ContentNode, ElementType } from "@/components/Editor/types";
import React, { useEffect, useState } from "react";

export const isImage = (
  node: ContentNode<any>,
): node is ContentNode<ElementType> => node.content?.type === "image";

export const Image = (props: { node: ContentNode<ElementType> }) => {
  return (
    <img className="m-2" src={props.node?.content?.value} alt="image"></img>
  );
};

export const isVideo = (
  node: ContentNode<any>,
): node is ContentNode<ElementType> => node.content?.type === "video";

export const Video = (props: { node: ContentNode<ElementType> }) => {
  return (
    <video className="m-2" autoPlay loop controls>
      <source src={props.node?.content?.value} type="video/mp4" />
    </video>
  );
};
