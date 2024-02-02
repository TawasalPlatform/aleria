"use client";

import { FormEvent, useState } from "react";
import { Message, nanoid } from "ai";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";
import { extractJsonFields } from "@/lib/extractJsonFields";
import { FunctionCallState } from "./FunctionCallState";
import ChatSendForm from "./ChatSendForm";
import useChatAutoScroll from "./useChatAutoScroll";
import bg from "@/public/aleria.png";
import { RefreshCcw, Pencil } from "lucide-react";
import { ImgGeneratorState } from "@/components/Chat/ImgGeneratorState";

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
  onClear: () => void;
}

export default function ChatView({
  messages,
  isLoading,
  input,
  handleInputChange,
  handleSubmit,
  agent,
  preview,
  onClear
}: ChatView) {
export default function ChatView({ messages, isLoading, input, handleInputChange, handleSubmit, agent, preview, reload, setMessages }: ChatView) {
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [editedMessage, setEditedMessage] = useState<string>('');
  const [editedMsgIndex, setEditedIndex] = useState<number>(0);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: "smooth",
    });

    handleSubmit(e);
  }

  const startEdit = (message: string) => {
    setIsEditing(true);
    setEditedIndex(messages.length - 2)
    setEditedMessage(message);
  }

  const chatRef = useChatAutoScroll(isLoading, messages);

  const userCn =
    "ml-auto bg-primary text-green-900 dark:text-primary-foreground";

  return (
    <div>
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
              <div key={nanoid()} className="flex flex-col">
                <Markdown
                  key={index}
                  remarkPlugins={[remarkGfm]}
                  components={{ h4: FunctionCallState, h3: ImgGeneratorState }}
                  className={cn(
                    "flex w-max flex-col rounded-lg px-3 py-2 text-sm bg-muted max-w-[75%] prose prose-slate prose-sm dark:prose-invert",
                    role === "user" && userCn
                  )}
                >
                  {extractJsonFields(content)}
                </Markdown>

                {index === messages.length - 2 && role === 'user' && (
                  <Pencil className="flex self-end" size={15} onClick={() => startEdit(messages[messages.length - 2].content)} />
                )}

                {index === messages.length - 1 && role === 'assistant' && !isLoading && !isEditing && (
                  <div className="flex px-2">
                    <RefreshCcw size={15} onClick={reload} />
                  </div>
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
      </div>
      <ChatSendForm
        onSubmit={onSubmit}
        inputValue={input}
        onChange={handleInputChange}
        agent={agent}
        preview={preview}
        isLoading={isLoading}
        messages={messages}
        onClear={onClear}
        isEditing={isEditing}
        editedMessage={editedMessage}
        setIsEditing={setIsEditing}
        reload={reload}
        setMessages={setMessages}
        index={editedMsgIndex}
      />
    </div>
  );
}
