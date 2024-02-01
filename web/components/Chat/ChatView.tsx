"use client";

import { FormEvent, useRef, useState } from "react";
import { Message, nanoid } from "ai";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";
import { extractJsonFields } from "@/lib/extractJsonFields";
import { ChatLoadingState } from "./ChatLoadingState";
import ChatSendForm from "./ChatSendForm";
import useChatAutoScroll from "./useChatAutoScroll";
import bg from "@/public/aleria.png";
import { RefreshCcw, Pencil } from "lucide-react";
import { MessageOnEdit } from "@/components/Chat/MessageOnEdit";

interface ChatView {
  messages: Message[];
  isLoading: boolean;
  input: any;
  handleInputChange: any;
  handleSubmit: any;
  agent: any;
  preview: any;
  reload: any;
  setMessages: (messages: Message[]) => void;
}

export default function ChatView({ messages, isLoading, input, handleInputChange, handleSubmit, agent, preview, reload, setMessages }: ChatView) {
  const [isEditing, setIsEditing] = useState<boolean>(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: "smooth",
    });

    handleSubmit(e);
  }

  const chatRef = useChatAutoScroll(isLoading, messages);

  const userCn =
    "ml-auto bg-primary text-green-900 dark:text-primary-foreground";

  return (
    <div className="flex gap-4 justify-between px-4 max-h-[calc(100vh_-_120px)] relative min-h-[660px] min-w-[80%]">
      <div
        ref={chatRef}
        className="space-y-2 w-full pb-32 bg-no-repeat bg-center relative overflow-scroll max-h-[calc(100vh_-_120px)]"
        style={{
          backgroundImage: messages.length < 1 ? `url(${bg.src})` : "none",
          backgroundSize: 300,
        }}
      >
        {messages.map(({ role, content }: any, index) => {
          return (
            <div key={nanoid()}>
              {isEditing && index === messages.length - 2 && role === 'user' ? (
                <MessageOnEdit
                  setMessages={setMessages}
                  message={content}
                  setIsEditing={setIsEditing}
                  agent={agent}
                  index={index}
                  reload={reload}
                  messages={messages}
                />
              ) : (
                <>
                  <Markdown
                    key={index}
                    remarkPlugins={[remarkGfm]}
                    components={{ h4: ChatLoadingState }}
                    className={cn(
                      "flex w-max flex-col rounded-lg px-3 py-2 text-sm bg-muted max-w-[75%] prose prose-slate prose-sm dark:prose-invert",
                      role === "user" && userCn
                    )}
                  >
                    {extractJsonFields(content)}
                  </Markdown>
                  {index === messages.length - 1 && role ==='assistant' && !isLoading && !isEditing && (
                    <div className="flex gap-4 px-2">
                      <RefreshCcw size={15} onClick={reload} />
                      <Pencil size={15} onClick={() => setIsEditing(true)} />
                    </div>
                  )}
                </>
              )}
            </div>
          );
        })}
        {isLoading && (
          <div className="flex">
            <Loader2 className="animate-spin text-primary" />
          </div>
        )}
      </div>
      <ChatSendForm
        onSubmit={onSubmit}
        inputValue={input}
        onChange={handleInputChange}
        agent={agent}
        preview={preview}
        isLoading={isLoading}
        isEditing={isEditing}
      />
    </div>
  );
}
