"use client";

import { Hints } from "@/components/Chat/Hints";
import { cn } from "@/lib/utils";
import bg from "@/public/aleria.svg";
import { ChatRequestOptions, Message } from "ai";
import { Loader2 } from "lucide-react";
import { ChangeEvent, FormEvent, ReactNode, useState } from "react";
import MessageComp from "./Message";
import ChatSendForm from "./SendForm";
import useChatAutoScroll from "./useChatAutoScroll";

import { Agent } from "@/types/common";
import Image from "next/image";
import { useDrop } from "react-dnd";

export const ItemTypes = {
  doc: "doc",
};

interface Props {
  header?: ReactNode;
  className?: string;
  messages: Message[];
  isLoading: boolean;
  input: string;
  handleInputChange: (
    e: ChangeEvent<HTMLInputElement> | ChangeEvent<HTMLTextAreaElement>,
  ) => void;
  handleSubmit: (
    e: FormEvent<HTMLFormElement>,
    chatRequestOptions?: ChatRequestOptions,
  ) => void;
  agent: Agent;
  preview: boolean | undefined;
  reload: (
    chatRequestOptions?: ChatRequestOptions,
  ) => Promise<string | null | undefined>;
  setMessages: (messages: Message[]) => void;
  onClear: () => void;
  streamStarted: boolean;
  prompt_generation: boolean | undefined;
}

export default function View({
  header,
  className,
  messages,
  isLoading,
  input,
  handleInputChange,
  handleSubmit,
  agent,
  preview,
  reload,
  setMessages,
  onClear,
  streamStarted,
  prompt_generation,
}: Props) {
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [, setEditedMessage] = useState<string>("");
  const [editedMsgIndex, setEditedIndex] = useState<number>(0);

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

  const [{}, drop] = useDrop(() => ({
    accept: ItemTypes.doc,
    drop: () => ({ name: "Dustbin" }),
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop(),
    }),
  }));

  return (
    <div ref={drop as any} className={className}>
      <div
        ref={chatRef as any}
        className="w-full pwa:h-screen h-dvh relative overflow-auto flex flex-col"
      >
        <div className={cn("sticky left-0 right-0 top-0")}>{header}</div>
        <div className="p-4 space-y-2 grow flex flex-col justify-end">
          {!messages.length ? (
            <>
              <Image
                src={bg}
                className="bg-no-repeat bg-center mx-auto grow opacity-75 saturate-150"
                width={150}
                height={150}
                alt="bg"
              />
              {!prompt_generation && <Hints />}
            </>
          ) : (
            messages.map(({ role, content }, index) => (
              <MessageComp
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
                prompt_generation={prompt_generation}
              />
            ))
          )}
          {isLoading && !streamStarted && (
            <Loader2 className="animate-spin text-primary" />
          )}
        </div>

        <ChatSendForm
          className="sticky left-0 right-0 bottom-0 backdrop-blur-md"
          onSubmit={onSubmit}
          inputValue={input}
          onChange={handleInputChange}
          preview={preview}
          isLoading={isLoading}
          messages={messages}
          onClear={onClear}
          isEditing={isEditing}
        />
      </div>
    </div>
  );
}
