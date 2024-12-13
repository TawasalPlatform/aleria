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

import { LoaderOrTitle } from "@/app/(main)/fluid/loader-or-title";
import { SelectContext } from "@/lib/chat/select";
import { cn } from "@/lib/utils";
import { formatDuration, intervalToDuration } from "date-fns";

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

function getContentWithoutFunctionCall(content: string) {
  const pattern = /<func[\s\S]*/;

  return content.replace(pattern, "");
}

export function ThMessage({
  content: initalContent,
  id,
  chatId,
  messages,
  setStreaming,
  timestamp: initialTimestamp,
  streamEndedAt: initialStreamEnd,
  model,
}: ExtendedMessage & {
  messages: ExtendedMessage[];
  setStreaming: Dispatch<SetStateAction<boolean>>;
  setMessages: Dispatch<SetStateAction<ExtendedMessage[]>>;
  rights: ChatRoles;
}) {
  const [content, setContent] = useState(
    getContentWithoutFunctionCall(initalContent || ""),
  );

  const [streamEndedAt, setStreamEndedAt] = useState(initialStreamEnd);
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
        setStreamEndedAt(payload.streamEndedAt);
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

  const { ds, setSelecting, ids, setIds } = useContext(SelectContext);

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
  const loadingTitle = "thinking";
  const resultTitle =
    streamEndedAt &&
    `thought for ${formatDuration(
      intervalToDuration({
        start: new Date(timestamp),
        end: new Date(streamEndedAt),
      }),
      { format: ["minutes", "seconds"] },
    )}`;

  return (
    extractResponseWithoutActions(content || "").trim() && (
      <div className="group flex">
        <div
          dir="auto"
          id={id}
          ref={ref}
          onClick={() => setIsShrinked(!isShrinked)}
          className={cn(
            "flex w-max max-w-[90vw] cursor-pointer flex-col overflow-x-auto rounded-3xl px-3 text-lg md:max-w-[655px]",
            isSelected && "ds-selected ds-hover",
          )}
        >
          <LoaderOrTitle
            loadingTitle={loadingTitle}
            resultTitle={resultTitle}
            isLoading={!streamEndedAt}
          />

          {!isShrinked && (
            <Markdown
              className={cn(
                "prose prose-slate dark:prose-invert text-sm",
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
