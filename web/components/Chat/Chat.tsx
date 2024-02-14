"use client";

import { Agent, Knowledge } from "@/types/common";
import { useChat } from "ai/react";
import ChatActions from "./ChatActions";
import ChatHeader from "./ChatHeader";
import ChatView from "./ChatView";

import { useRouter } from "next/navigation";
import { del, setAgent } from "@/app/actions";
import { useEffect, useState } from "react";
import { ChatTooltip } from "@/components/Chat/ChatTooltip";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";

interface ChatProps {
  id?: string;
  agent?: Agent;
  preview?: boolean;
}

export default function Chat({ id, agent, preview }: ChatProps) {
  const [isDeletingKnowledge, setDeleting] = useState<string>("");
  const [streamStarted, setStreamStarted] = useState<boolean>(false)
  const router = useRouter();
  const { instructions, knowledge, history } = agent || {};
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
    initialMessages: history,
    onResponse: () => {
      setStreamStarted(true);
    },
    onFinish: () => {
      setStreamStarted(false);
    }
  });

  useEffect(() => {
    console.log({ agent });
  }, [agent]);

  async function onDelete() {
    if (id) {
      try {
        await del(id);
      } catch (err) {
        console.log("error occured while deleting agent: ", err);
        throw err;
      }
      router.push("/");
    }
  }

  async function onClear() {
      if (id && agent) {
        try {
          await setAgent(id, {
            ...agent,
            history: [],
          });
          setMessages([]);
        } catch (err) {
          console.log("error occured while clearing history: ", err);
          throw err;
        }
      }
  }

  async function onDeleteKnowledge(fileName: string) {
    if (knowledge && agent && id) {
      const formattedKnowledge: Knowledge[] = knowledge?.filter(
        (file) => file.name != fileName,
      );
      setDeleting(fileName);
      try {
        await setAgent(id, {
          ...agent,
          knowledge: formattedKnowledge,
        });
      } catch (err) {
        console.log("error occured while deleting knowledge: ", err);
        throw err;
      } finally {
        setDeleting("");
      }
    }
  }

  return (
    <ResizablePanelGroup
      className="w-full flex flex-col justify-between transition-all overflow-hidden max-h-[calc(100vh_-_40px)]"
      direction="horizontal"
    >
      <ResizablePanel defaultSize={100} minSize={60}>
      <div className="sticky z-10 top-0 p-4 backdrop-blur-md">
        <div className="flex justify-between">
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-bold">{agent?.name}</h1>
            <ChatTooltip
              knowledge={agent?.knowledge}
              isDeletingKnowledge={isDeletingKnowledge}
              onDeleteKnowledge={onDeleteKnowledge}
            />
          </div>
          <ChatActions
            isLoading={isLoading}
            messages={messages}
            onClear={onClear}
            onDelete={onDelete}
            preview={preview}
          />
        </div>
        <ChatHeader
          preview={preview}
          instructions={instructions}
          messages={messages}
        />
      </div>
      <ChatView
        messages={messages}
        setMessages={setMessages}
        isLoading={isLoading}
        input={input}
        handleInputChange={handleInputChange}
        handleSubmit={handleSubmit}
        agent={agent}
        preview={preview}
        reload={reload}
        onClear={onClear}
        streamStarted={streamStarted}
      />
      </ResizablePanel>
      {/*{!preview && (*/}
      {/*  <>*/}
      {/*    <ResizableHandle withHandle />*/}
      {/*    <ResizablePanel*/}
      {/*      defaultSize={20}*/}
      {/*      minSize={0}*/}
      {/*      maxSize={50}*/}
      {/*      className="px-4 text-center max-h-screen flex align-middle items-center"*/}
      {/*    >*/}
      {/*      <p>pdf view will be here in the next update</p>*/}
      {/*      /!*<PdfViewer agent={agent} messages={messages} />*!/*/}
      {/*    </ResizablePanel>*/}
      {/*  </>*/}
      {/*)}*/}
    </ResizablePanelGroup>
  );
}
