"use client";

import { MessageChunk } from "@/lib/chat/use-chat";
import { extractResponseWithoutActions } from "@/lib/extractJsonFields";
import { useSocketOn } from "@/lib/socket/client";
import { ChatRoles, ExtendedMessage } from "@aleria/db";
import {
  Dispatch,
  SetStateAction,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import Markdown from "react-markdown";
export { type MessageChunk } from "@aleria/db";

import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";

import { PluggableList } from "react-markdown/lib";

import { CodeBlock, Pre } from "@/components/chat/code-block";

import { SelectContext } from "@/lib/chat/select";
import { cn } from "@/lib/utils";
import { Duration, intervalToDuration } from "date-fns";
import { Check, Loader2 } from "lucide-react";

export const remarkPlugins = [
  remarkGfm,
  // remarkCitePlugin,
  [remarkMath, { singleDollarTextMath: false }],
] as PluggableList;

export const rehypePlugins = [
  [rehypeKatex, { throwOnError: false, strict: "ignore" }],
] as PluggableList;

const mdComponents = {
  pre: Pre,
  code: CodeBlock,
  // cite: Citation,
  img: (props: any) => {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        alt="generated-image"
        {...props}
        className="not-prose my-1 rounded-2xl"
      />
    );
  },
};

function formatDuration(duration: Duration) {
  if (duration?.minutes && duration.minutes > 0) {
    return `${duration.minutes} minutes and ${duration.seconds} seconds`;
  } else if (duration?.seconds && duration.seconds < 1) {
    return "less than a second";
  } else {
    return `${duration.seconds} seconds`;
  }
}

function getContentWithoutFunctionCall(content: string) {
  const pattern = /<func[\s\S]*/;

  return content.replace(pattern, "");
}

export function ThMessage({
  content: initalContent,
  id,
  setMessages,
  chatId,
  forwardedFromChatId,
  messages,
  setStreaming,
  timestamp: initialTimestamp,
  streamEnd: initalStreamEnd,
}: ExtendedMessage & {
  messages: ExtendedMessage[];
  setStreaming: Dispatch<SetStateAction<boolean>>;
  setMessages: Dispatch<SetStateAction<ExtendedMessage[]>>;
  rights: ChatRoles;
}) {
  const [content, setContent] = useState(
    getContentWithoutFunctionCall(initalContent || ""),
  );

  const [streamEnd, setStreamEnd] = useState(initalStreamEnd);
  const [timestamp, setTimestamp] = useState(initialTimestamp);

  const [isShrinked, setIsShrinked] = useState(true);

  useSocketOn(
    "message_stream-chunk",
    (chunk: MessageChunk) => {
      if (chunk.id === id) {
        setStreaming(true);
        const cleanedContent = getContentWithoutFunctionCall(chunk.acc);
        setContent(cleanedContent);
      }
    },
    [messages],
  );

  useSocketOn(
    "message_stream-finish",
    (payload: ExtendedMessage) => {
      if (
        (payload.chatId === chatId || payload.chatId === null) &&
        payload.id === id
      ) {
        setStreaming(false);
        setTimestamp(payload.timestamp);
        setStreamEnd(payload.streamEnd);
      }
    },
    [messages],
  );

  useSocketOn(
    "message_stream-aborted",
    (payload: ExtendedMessage) => {
      if (payload.chatId === chatId || payload.chatId === null)
        setStreaming(false);
    },
    [messages],
  );

  const { ds, setSelecting, ids, setIds, onSelect, chatList } =
    useContext(SelectContext);

  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current as unknown as HTMLElement;
    if (!element || !ds) return;

    ds.addSelectables(element);
  }, [ds, ref]);

  useEffect(() => {
    if (!ds) return;

    const subscriber = ds.subscribe("DS:end", ({ items }) => {
      const ids = items.map((item) => item.id);

      setIds(ids);
      setSelecting(true);
    });

    return () => ds.unsubscribe("DS:end", undefined, subscriber!);
  }, [ds, id, content, setIds, setSelecting]);

  const isSelected = ids.includes(id);

  return (
    extractResponseWithoutActions(content || "").trim() && (
      <div className="group flex gap-1">
        <div
          dir="auto"
          id={id}
          ref={ref}
          onClick={() => setIsShrinked(!isShrinked)}
          className={cn(
            "bg-muted/20 flex w-max max-w-[90vw] cursor-pointer flex-col overflow-x-auto rounded-3xl px-3 py-2 md:max-w-[655px]",
            isSelected && "ds-selected ds-hover",
          )}
        >
          {streamEnd ? (
            <p className="text-primary flex max-w-[655px] items-center gap-1 whitespace-pre-wrap align-middle">
              <Check size={18} className="shrink-0" />
              thinked for{" "}
              {formatDuration(
                intervalToDuration({
                  start: new Date(timestamp),
                  end: streamEnd,
                }),
              )}
            </p>
          ) : (
            <p className="text-primary flex max-w-[655px] animate-pulse items-center gap-1 whitespace-pre-wrap align-middle">
              <Loader2 size={18} className="shrink-0 animate-spin" />
              thinking
            </p>
          )}
          {!isShrinked && (
            <Markdown
              className={cn(
                "prose prose-slate dark:prose-invert mt-2 text-xs",
                isShrinked && "line-clamp-6",
              )}
              remarkPlugins={remarkPlugins}
              rehypePlugins={rehypePlugins}
              components={mdComponents}
            >
              {extractResponseWithoutActions(content || "").trim()}
            </Markdown>
          )}
        </div>
      </div>
    )
  );
}
