import { ContentNode, ListType } from "@/components/Editor/types";
import React from "react";
import { PopupContainer } from "@/components/Editor/PopupContainer";

export const isList = (node: ContentNode<any>): node is ContentNode<ListType> =>
  node?.content?.children != undefined;

export const List = (props: { node: ContentNode<ListType> }) => {
  return (
    <div
      {...props}
      className={`flex flex-1 justify-stretch flex-${props.node?.content?.direction}`}
    >
      {props.node?.content?.children?.map((child) => {
        if (!child.node) {
          return <></>;
        }
        return (
          <div key={child.node.id} className={`flex-${child.size}`}>
            <PopupContainer node={child.node} />
          </div>
        );
      })}
    </div>
  );
};
