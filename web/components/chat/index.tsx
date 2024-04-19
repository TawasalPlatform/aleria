"use client";

import { Agent } from "@/types/common";
import { useChat } from "ai/react";

import {
  FormEvent,
  LegacyRef,
  ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

import { DocNode } from "@/app/agents/[id]/docs/tree/page";
import { messages } from "@aleria/drizzle";
import { Message as MessageType } from "ai";

import { cn } from "@/lib/utils";
import bg from "@/public/aleria.svg";
import { Loader2 } from "lucide-react";

import useChatAutoScroll from "@/components/chat/useChatAutoScroll";
import { Header } from "@/components/header";
import Image from "next/image";
import { useDrop } from "react-dnd";

import { Hints } from "@/components/chat/hints";
import { Message } from "@/components/chat/message";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ChevronRight } from "lucide-react";
import { Dropzone } from "../ui/dropzone";

export const ItemTypes = {
  doc: "doc",
};

interface ChatProps {
  id?: string;
  agent: Agent;
  header?: ReactNode;
  initialMessages?: (typeof messages.$inferSelect)[];
  docs?: DocNode[];
}

export function Chat({ agent, initialMessages, docs }: ChatProps) {
  const [streamStarted, setStreamStarted] = useState<boolean>(false);

  const {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    isLoading,
    setMessages,
    reload,
  } = useChat({
    body: { agent },
    api: "/api/chat",
    initialMessages: (initialMessages as MessageType[]) || [],
    onResponse: () => {
      setStreamStarted(true);
    },
    onFinish: () => {
      setStreamStarted(false);
    },
  });

  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [, setEditedMessage] = useState<string>("");
  const [editedMsgIndex, setEditedIndex] = useState<number>(0);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      const scrollHeight = textarea.scrollHeight;
      const maxHeight = 7 * 24;
      textarea.style.height = `${Math.min(scrollHeight, maxHeight)}px`;
    }
  }, [input]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: "smooth",
    });

    handleSubmit(e);
  }

  const startEdit = (message: string, index: number) => {
    setIsEditing(true);
    setEditedIndex(index);
    setEditedMessage(message);
  };

  const chatRef = useChatAutoScroll(isLoading, messages);

  const [{ canDrop }, drop] = useDrop(() => ({
    accept: ItemTypes.doc,
    drop: () => ({ name: "Dustbin" }),
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop(),
    }),
  }));

  return (
    <div
      className="relative"
      ref={drop as unknown as LegacyRef<HTMLDivElement>}
    >
      {canDrop && <Dropzone />}
      <div
        ref={chatRef}
        className="w-full pwa:h-screen h-dvh relative overflow-auto flex flex-col"
      >
        <div className={cn("sticky left-0 right-0 top-0")}>
          <Header
            agent={agent}
            isLoading={isLoading}
            messages={messages}
            setMessages={setMessages}
            docs={docs}
          />
        </div>
        <div className="p-4 space-y-2 grow flex flex-col justify-end">
          {!messages.length ? (
            <>
              <Image
                src={bg}
                className="bg-no-repeat bg-center mx-auto grow"
                width={150}
                height={150}
                alt="bg"
              />
              <Hints />
            </>
          ) : (
            messages.map(({ role, content }, index) => (
              <Message
                key={index}
                role={role}
                content={content}
                isEditing={isEditing}
                index={index}
                editedMsgIndex={editedMsgIndex}
                setMessages={setMessages}
                reload={reload}
                messages={messages}
                agent={agent}
                setIsEditing={setIsEditing}
                startEdit={startEdit}
                isLoading={isLoading}
              />
            ))
          )}
          {isLoading && !streamStarted && (
            <Loader2 className="animate-spin text-primary" />
          )}
        </div>

        <div className="w-full sticky left-0 right-0 bottom-0 backdrop-blur-md">
          <form
            onSubmit={onSubmit}
            className="w-full flex pt-2 pb-6 md:pb-2 px-4 items-end relative"
          >
            <Textarea
              ref={textareaRef}
              placeholder="Message…"
              value={input}
              onChange={handleInputChange}
              rows={1}
              className="resize-none text-base border-border/50 focus:border-transparent min-h-[50px] items-center pr-10"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  onSubmit(e as unknown as FormEvent<HTMLFormElement>);
                }
              }}
            />
            <Button
              type="submit"
              size="icon"
              // variant="secondary"
              className="ml-2 md:bottom-3 bottom-7 right-5 absolute"
              disabled={isLoading || isEditing}
            >
              {isLoading ? (
                <Loader2 className="animate-spin" />
              ) : (
                <ChevronRight />
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
