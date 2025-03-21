"use client";

import { kindToRoute } from "@/app/(main)/chats/[id]/kindToRoute";
import { CodeBlock, Pre } from "@/components/chat/code-block";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useTranslations } from "@/i18n/provider";
import { revalidate } from "@/lib/chat/revalidate";
import { SelectContext } from "@/lib/chat/select";
import { useModel } from "@/lib/model-context";
import { useSettings } from "@/lib/settings-provider";
import { useSocket, useSocketOn } from "@/lib/socket/client";
import { cn } from "@/lib/utils";
import {
  ChatKind,
  ChatRoles,
  ExtendedMessage,
  MessageChunk,
  Model,
} from "@aleria/db";
import { getContentSeparatedByThinking } from "@aleria/db/lib";
import { format } from "date-fns";
import {
  Asterisk,
  ChartNoAxesGantt,
  CheckCircle2,
  Copy,
  MoreVerticalIcon,
  MoveUpRight,
  RefreshCcw,
  Trash,
} from "lucide-react";
import Link from "next/link";
import {
  Dispatch,
  SetStateAction,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import Markdown, { Components } from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
export { type MessageChunk } from "@aleria/db";

export const remarkPlugins = [
  remarkGfm,
  [remarkMath, { singleDollarTextMath: false }],
] as any;

export const rehypePlugins = [
  [rehypeKatex, { throwOnError: false, strict: "ignore" }],
] as any;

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
  a: ({ node, children }) => {
    const isInternalLink = (node?.properties.href as string)?.startsWith(
      process.env.NEXT_PUBLIC_URL!,
    );

    const link = isInternalLink ? (
      <Link href={node?.properties.href as string}>{children}</Link>
    ) : (
      <a href={node?.properties.href as string} target="_blank">
        {children}
      </a>
    );

    if (node?.properties.title) {
      const domain = new URL(node?.properties.href?.toString() || "").hostname;

      return (
        <TooltipProvider delayDuration={0}>
          <Tooltip>
            <TooltipTrigger asChild>
              <sup className="text-primary cursor-pointer">
                <Asterisk className="-ml-1 -mt-2 inline" size={12} />
              </sup>
            </TooltipTrigger>
            <TooltipContent className="max-w-sm" align="start">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <i>"{node?.properties.title}"</i>
              <br />
              {node?.properties.caption}
              <br />
              {link}{" "}
              <img
                src={`https://www.google.com/s2/favicons?domain=${domain}&sz=32`}
                alt="source"
                className="m-0 ml-1 inline-block h-4 w-4 rounded-sm"
              />
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    }

    return link;
  },
} as Components;

export function AiMessage({
  kind,
  content: initialContent,
  id,
  setMessages,
  chatId,
  timestamp,
  rights,
  forwardedFromChatId,
  messages,
  model,
  setStreaming,
  isExpanded,
}: ExtendedMessage & {
  kind: ChatKind | undefined | null;
  messages: ExtendedMessage[];
  setStreaming: Dispatch<SetStateAction<boolean>>;
  setMessages: Dispatch<SetStateAction<ExtendedMessage[]>>;
  rights: ChatRoles;
  isStreaming: boolean;
  isExpanded?: boolean;
}) {
  const t = useTranslations();

  const { socket } = useSocket();
  const { model: selectedModel } = useModel();
  const { plan } = useSettings();

  const [thoughts, response] = getContentSeparatedByThinking(
    model as Model,
    initialContent!,
  );

  const [thinking, setThinking] = useState(thoughts);
  const [content, setContent] = useState(response);

  useSocketOn(
    "message_stream-chunk",
    (chunk: MessageChunk) => {
      if (chunk.id === id) {
        setStreaming(true);

        const [thoughts, response] = getContentSeparatedByThinking(
          model as Model,
          chunk.acc!,
        );

        setThinking(thoughts);
        setContent(response);
      }
    },
    [messages],
  );

  useSocketOn(
    "message_stream-finish",
    (payload: ExtendedMessage) => {
      if (payload.chatId === chatId || payload.chatId === null) {
        setStreaming(false);

        revalidate(`/${kindToRoute[kind as ChatKind]}/${payload.chatId}`);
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

  const remove = async () => {
    try {
      const payload = {
        id,
      };
      socket?.emit("message_removed", payload);
    } catch (error) {
      console.error("error occured while deleting message: ", { error });
      throw error;
    }
  };

  const reload = async () => {
    try {
      const payload = {
        chatId,
        messageId: id,
        model: selectedModel,
        chatKind: kind,
        plan,
      };

      setMessages((oldMessages) => {
        const targetMessage = oldMessages.findIndex((m) => m.id === id);
        const sliceToTarget = oldMessages.slice(0, targetMessage);

        const lastUserMessageIndex = sliceToTarget.findLastIndex(
          (m) => m.role === "user",
        );

        return oldMessages.slice(0, lastUserMessageIndex);
      });

      // please zyn arc already
      socket?.emit("message_reload", payload);
    } catch (error) {
      console.error("error occured while reloading message: ", { error });
      throw error;
    }
  };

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

  const forwardOrigin =
    forwardedFromChatId === "feed"
      ? "feed"
      : chatList?.find(({ id }) => id === forwardedFromChatId)?.name;

  const isSelected = ids.includes(id);
  const forwardOriginLink =
    forwardedFromChatId === "feed" ? "/feed" : `/chats/${forwardedFromChatId}`;

  if (thinking || content) {
    return (
      <div className="group flex gap-1 md:-ml-3">
        <div
          dir="auto"
          id={id}
          ref={ref}
          className={cn(
            "bg-muted/30 flex w-max max-w-[90vw] flex-col overflow-x-auto rounded-3xl px-3 py-2 md:max-w-[655px]",
            isSelected && "ds-selected ds-hover",
          )}
        >
          {thinking && (
            <section
              className={cn(
                "ring-muted/50 relative -mx-3 -mb-1 -mt-2 max-h-32 min-h-32 overflow-hidden rounded-3xl px-3 ring ring-inset md:max-w-[655px]",
                content && "mb-1 max-h-28 min-h-28",
                isExpanded && "h-auto max-h-none pb-2",
              )}
            >
              {!isExpanded && (
                <div className="absolute bottom-0 left-0 right-0 top-0 bg-gradient-to-b from-[#f9f9f90f] to-[#FBFBFB] dark:from-[#04061200] dark:to-[#0B0B0B]"></div>
              )}
              <h2
                className={cn(
                  "text-muted-foreground flex items-center gap-1 pb-1 pt-3 text-xl font-semibold",
                  !content && "animate-pulse",
                )}
              >
                <ChartNoAxesGantt size={18} /> internal monologue
                {!content && "..."}
              </h2>
              {/* i know i know */}
              {isExpanded ? (
                <Markdown
                  className={cn("prose prose-slate dark:prose-invert")}
                  remarkPlugins={remarkPlugins}
                  rehypePlugins={rehypePlugins}
                  components={mdComponents}
                >
                  {thinking}
                </Markdown>
              ) : content ? (
                <p
                  className={cn(
                    "prose prose-slate dark:prose-invert text-muted-foreground pb-2",
                  )}
                >
                  {thinking.substring(0, 168)}...
                </p>
              ) : (
                <p
                  className={cn(
                    "prose prose-slate dark:prose-invert text-muted-foreground pb-2",
                  )}
                >
                  {thinking.substring(thinking.length - 200)}
                </p>
              )}
            </section>
          )}

          {content?.trim() && (
            <>
              {forwardOrigin && (
                <Link
                  href={forwardOriginLink}
                  className={cn("text-primary mb-1 block text-xs")}
                >
                  forwarded from /{forwardOrigin}
                </Link>
              )}

              <Markdown
                className={cn("prose prose-slate dark:prose-invert")}
                remarkPlugins={remarkPlugins}
                rehypePlugins={rehypePlugins}
                components={mdComponents}
              >
                {content}
              </Markdown>
            </>
          )}
        </div>

        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button
              size="icon"
              variant="ghost"
              className="hover:text-primary text-muted-foreground/70 md:text-foreground sticky top-11 mt-1 w-4 hover:bg-transparent group-hover:visible md:invisible"
            >
              <MoreVerticalIcon size={16} />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            className="bg-background w-40"
            align="start"
            alignOffset={20}
            sideOffset={4}
          >
            <DropdownMenuLabel className="text-muted-foreground text-xs font-normal">
              {format(timestamp || new Date(), "dd MMM, HH:mm")}
            </DropdownMenuLabel>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={() => navigator.clipboard.writeText(content || "")}
            >
              <Copy size={14} className="me-2" />
              {t.copyText}
            </DropdownMenuItem>

            <DropdownMenuItem asChild>
              <Link href={`/messages/${id}`} className="cursor-pointer">
                <MoveUpRight size={14} className="me-2" />
                {t.open}
              </Link>
            </DropdownMenuItem>

            {rights !== "read" && (
              <>
                <DropdownMenuItem onClick={() => reload()}>
                  <RefreshCcw size={14} className="me-2" />
                  {t.regenerate}
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() => remove()}
                  className="text-red-500 hover:text-red-500 focus:text-red-500"
                >
                  <Trash size={14} className="me-2" />
                  {t.delete}
                </DropdownMenuItem>

                <DropdownMenuItem onClick={() => onSelect(id)}>
                  <CheckCircle2 size={14} className="me-2" />
                  {t.select}
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    );
  }

  return null;
}
