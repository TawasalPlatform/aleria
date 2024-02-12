"use client";

import React, {
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { ContentNode } from "@/components/Editor/types";
import { PopupContainer } from "@/components/Editor/PopupContainer";
import { EscapeKeyListener } from "@/components/Editor/EscapeKeyListener";
import { SendHorizontal, StarsIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useCMDListener, useKeyListener } from "@/components/Editor/hooks";
import { Agent, Presentation } from "@/types/common";
import { useChat } from "ai/react";
import { Message, nanoid } from "ai";
import { extractLastJson } from "@/components/Editor/parser";
import { SaveEditedSlide } from "@/components/Presentations/SaveEditedSlide";
import { useDebouncedCallback } from "use-debounce";
import { pdfFewShot } from "@/components/prompts";

type EditorProps = {
  presentation: Presentation;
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

function Debug(props: any) {
  const { selected, hovered } = React.useContext(PopupContext);
  return (
    <div className="w-1/3">
      slideID = #{props.slideID} selected = #{selected?.id} hovered = #
      {hovered?.id}
    </div>
  );
}

const useAI = (agent: Agent) => {
  const [loading, setLoading] = useState(false);
  const chat = useChat({
    body: { agent },
    api: "/api/chat",
    initialMessages: [],
    onResponse: () => {
      // кайф
    },
    onFinish: () => {
      setLoading(false);
    },
  });
  // console.log("usAI render", chat.messages);
  const send = async (input: string) => {
    setLoading(true);
    chat.setMessages([]);
    const response = await chat.append({
      id: nanoid(),
      content: input,
      role: "user",
    });
    console.log("sent", chat);
  };

  const lastMessage: Message | undefined =
    chat.messages[chat.messages.length - 1];

  return { loading, send, lastMessage };
};

function isContentNode(lastJson: any): lastJson is ContentNode {
  return lastJson && lastJson.content && !lastJson.status;
}

type Action = {
  content: string;
  status: string;
};

function isAction(lastJson: any): lastJson is Action {
  return lastJson && lastJson.content && lastJson.status;
}

function isTool(row: any): row is { name: string; arguments: any } {
  return row && row.name && row.arguments;
}

function toolText(name: string, args: any) {
  return name + " " + JSON.stringify(args);
}

function useDebouncedMemo<T>(mapper: () => T, deps = [], delay: number): T {
  // add debounce here
  return useMemo(mapper, deps);
}

const SlideAIInput = (props: {
  agentID: any;
  slide: ContentNode;
  onChange: (slide: ContentNode) => void;
  presentation: Presentation;
}) => {
  const chat = useAI({
    id: props.agentID,
    description: "",
    history: pdfFewShot.map((i) => ({ id: nanoid(), ...i })),
    instructions: "",
    name: "",
    knowledge: props.presentation.knowledge || [],
  });

  const inputRef = React.useRef<HTMLInputElement>(null);
  const [input, setInput] = useState("");
  const [focused, setFocused] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const loading = chat.loading;

  const performThink = useCallback(() => {
    setError(undefined);
    chat.send(input);
  }, [input]);

  const action = useDebouncedMemo(
    () => {
      const lastJson = extractLastJson(chat.lastMessage?.content);
      // console.log("checking action", lastJson);
      if (isAction(lastJson)) {
        // console.log("Changing last action", lastJson);
        return lastJson;
      }

      if (isTool(lastJson)) {
        // console.log("tool detected");
        return { content: toolText(lastJson.name, lastJson.arguments) };
      }
      return undefined;
    },
    // @ts-ignore
    [chat.lastMessage?.content],
    300,
  );

  const debouncedCheck = useDebouncedCallback(() => {
    if (chat.lastMessage?.role === "assistant") {
      const lastJson = extractLastJson(chat.lastMessage.content);
      console.log("last message arrived", chat.lastMessage?.content, lastJson);
      if (isContentNode(lastJson)) {
        console.log("Changing last content node", lastJson);
        props.onChange(lastJson as ContentNode);
      } else {
        if (!loading) {
          setError("Error happened");
        }
      }
      //
    }
  }, 10);

  useEffect(() => {
    debouncedCheck();
  }, [chat.lastMessage?.content]);

  useCMDListener("k", () => {
    console.log("CMD + K pressed", focused);
    if (focused) {
      inputRef.current?.blur();
    } else {
      inputRef.current?.focus();
    }
  });
  useKeyListener("Escape", () => {
    inputRef.current?.blur();
  });

  return (
    <div className="relative">
      <div className="top-full mt-1 left-0 right-0 absolute">
        <div className="flex flex-col items-center justify-center">
          {(action?.content || loading) && (
            <div className="text-xs text-center mb-1 w-96 text-nowrap text-ring animate-pulse">
              🚀 {action?.content || (loading ? "Computing..." : "")} 🚀
            </div>
          )}
          {error && (
            <div className="text-xs text-center mb-1 w-96 text-nowrap text-red-500 animate-pulse">
              {error}
            </div>
          )}
          <div
            onClick={(e) => e.stopPropagation()}
            className={`p-2 space-x-2 mb-0 rounded-sm bg-card border border-input shadow-xl flex items-center transition
          ${loading ? "animate-pulse" : ""}
          ${focused ? "scale-110 mb-2" : ""}
          `}
          >
            <StarsIcon className="text-primary mx-1" />
            <Input
              ref={inputRef}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              disabled={loading}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  performThink();
                }
              }}
              className="h-8 w-64"
              placeholder={!focused ? "CMD + K to Ask Aleria" : "Ask Aleria"}
            />
            <Button
              disabled={!input || loading}
              className="h-8 w-12"
              size="sm"
              onClick={() => {
                performThink();
              }}
            >
              {loading ? "..." : <SendHorizontal size={16} />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

const Editor = (props: EditorProps) => {
  const [slide, setSlide] = useState<ContentNode>(
    props.presentation.slides[Number(props.id) - 1],
  );
  console.log("Editor render", slide);
  return (
    <PopupContextProvider>
      <EscapeKeyListener />
      <div className="h-full items-center p-5 bg-secondary" id={"slide"}>
        <div className="flex justify-between items-center mb-2">
          <div>
            <h4 className="text-lg font-semibold">
              action model (v.02) generated computer-readable response:
            </h4>
            <pre className="max-w-[60rem] truncate">
              {JSON.stringify(slide)}
            </pre>
          </div>
          <SaveEditedSlide
            presentation={props.presentation}
            editedSlide={slide}
            slide_id={props.id}
          />
        </div>
        {/*<Debug slideID={props.id} />*/}
        <div
          className="h-5/6 bg-card rounded-3xl flex p-4 overflow-scroll"
          id="slide"
        >
          <PopupContainer node={slide} />
        </div>
        <SlideAIInput
          agentID={props.presentation.id}
          slide={slide}
          onChange={(slide) => setSlide(slide)}
          presentation={props.presentation}
        />
      </div>
    </PopupContextProvider>
  );
};
export default Editor;
