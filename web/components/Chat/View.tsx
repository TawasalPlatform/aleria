"use client";

import { FormEvent, ReactNode, useState } from "react";
import { Message } from "ai";
import { Loader2 } from "lucide-react";
import ChatSendForm from "./SendForm";
import useChatAutoScroll from "./useChatAutoScroll";
import bg from "@/public/aleria.png";
import MessageComp  from "./Message";
import { cn } from "@/lib/utils";
import { Hints } from "@/components/Chat/Hints";

interface Props {
  header?: ReactNode;
  className?: string;
  messages: Message[];
  isLoading: boolean;
  input: any;
  handleInputChange: any;
  handleSubmit: any;
  agent: any;
  preview: any;
  reload: any;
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
  prompt_generation
}: Props) {
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [editedMessage, setEditedMessage] = useState<string>("");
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

  return (
    <div className={className}>
      <div
        ref={chatRef}
        className="w-full pwa:h-screen h-dvh relative overflow-auto flex flex-col"
      >
        <div className={cn("sticky left-0 right-0 top-0",
          prompt_generation ? "flex justify-center w-full" : ""
        )}
        >
          {header}
        </div>
        <div className="p-4 space-y-2 grow flex flex-col justify-end">
          {!messages.length ? (
            <>
              <div
                className="bg-no-repeat bg-center grow"
                style={{
                  backgroundImage: `url(${bg.src})`,
                  backgroundSize: 300,
                }}
              >
              </div>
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
          agent={agent}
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
