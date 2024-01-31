"use client";

import { FormEvent } from "react";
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
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@/components/ui/resizable";
import { PdfViewer } from "@/components/Chat/PdfPreview";

interface ChatView {
  messages: Message[];
  isLoading: boolean;
  input: any;
  handleInputChange: any;
  handleSubmit: any;
  agent: any;
  preview: any;
}

export default function ChatView({
  messages,
  isLoading,
  input,
  handleInputChange,
  handleSubmit,
  agent,
  preview,
}: ChatView) {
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
    <ResizablePanelGroup className="flex" direction="horizontal">
      <ResizablePanel
        className="flex gap-4 justify-between px-4 max-h-[calc(100vh_-_80px)] relative min-h-[650px] min-w-[80%]"
        defaultSize={80}
      >
        <div
          ref={chatRef}
          className="space-y-2 w-full pb-32 bg-no-repeat bg-center relative overflow-scroll max-h-[calc(100vh_-_80px)]"
          style={{
            backgroundImage: messages.length < 1 ? `url(${bg.src})` : "none",
            backgroundSize: 300,
          }}
        >
          {messages.map(({ role, content }: any) => {
            return (
              <div key={nanoid()}>
                <Markdown
                  remarkPlugins={[remarkGfm]}
                  components={{ h4: ChatLoadingState }}
                  className={cn(
                    "flex w-max flex-col rounded-lg px-3 py-2 text-sm bg-muted max-w-[75%] prose prose-slate prose-sm dark:prose-invert",
                    role === "user" && userCn
                  )}
                >
                  {extractJsonFields(content)}
                </Markdown>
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
        />
      </ResizablePanel>
      {!preview && (
        <>
          <ResizableHandle withHandle />
          <ResizablePanel
            defaultSize={20}
            minSize={0}
            maxSize={50}
            className="px-4 text-center max-h-screen flex align-middle items-center"
          >
            <p>pdf view will be here in the next update</p>
            {/*<PdfViewer agent={agent} messages={messages} />*/}
          </ResizablePanel>
        </>
      )}
    </ResizablePanelGroup>
  );
}
