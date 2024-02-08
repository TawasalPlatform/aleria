"use client";

import React, { ReactNode, useState } from "react";
import { ContentNode } from "@/components/Editor/types";
import { PopupContainer } from "@/components/Editor/PopupContainer";
import { EscapeKeyListener } from "@/components/Editor/EscapeKeyListener";

type EditorProps = {
  content: ContentNode;
  id: string;
};

type Element = ContentNode | undefined;

type PopupState = {
  selected: Element;
  setSelected: (selection: Element) => void;
  hovered: Element;
  setHovered: (selection: Element) => void;
};

export const PopupContext = React.createContext<PopupState>({} as PopupState);

const PopupContextProvider = (props: { children: ReactNode }) => {
  const [selected, setSelected] = useState<Element>();
  const [hovered, setHovered] = useState<Element>();
  return (
    <PopupContext.Provider
      value={{ selected, setSelected, hovered, setHovered }}
    >
      {props.children}
    </PopupContext.Provider>
  );
};

function Debug() {
  const { selected, hovered } = React.useContext(PopupContext);
  return (
    <div className="w-4/5">
      selected = #{selected?.id} hovered = #{hovered?.id}
    </div>
  );
}

const Editor = (props: EditorProps) => {
  return (
    <PopupContextProvider>
      <EscapeKeyListener />
      <div className="h-full flex flex-col items-center justify-center bg-gray-100" id={props.id}>
        <Debug />
        <div className="w-4/5 aspect-video bg-white rounded-3xl flex p-4">
          <PopupContainer node={props.content} />
        </div>
      </div>
    </PopupContextProvider>
  );
};
export default Editor;
