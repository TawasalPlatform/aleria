"use client";

import { Agent } from "@/types/common";
import { useChat } from "ai/react";
import View from "./View";

import { onClearAgent } from "@/app/chat/actions";
import { ReactNode, useState } from "react";

import { Header } from "@/components/header";

import { DocNode } from "@/app/agents/[id]/docs/tree/page";
import logger from "@/lib/logger";
import { messages } from "@aleria/drizzle";
import { Message } from "ai";

// import { useChat } from "@/app/webrtc/useChat";

interface ChatProps {
  id?: string;
  agent: Agent;
  preview?: boolean;
  prompt_generation?: boolean;
  header?: ReactNode;
  initialMessages?: (typeof messages.$inferSelect)[];
  docs?: DocNode[];
}

export function Chat({
  agent,
  preview,
  prompt_generation,
  header,
  initialMessages,
  docs,
}: ChatProps) {
  const [streamStarted, setStreamStarted] = useState<boolean>(false);
  const {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    isLoading,
    setMessages,
    reload,
    // } = useChat();
  } = useChat({
    body: { agent, prompt_generation },
    api: "/api/chat",
    initialMessages: preview ? [] : (initialMessages as Message[]) || [],
    onResponse: () => {
      setStreamStarted(true);
    },
    onFinish: () => {
      setStreamStarted(false);
    },
  });

  async function onClear() {
    try {
      await onClearAgent(agent.id);
      setMessages([]);
    } catch (error) {
      logger.error("error occured while clearing history: ", { error });
      throw error;
    }
  }

  return (
    <View
      header={
        prompt_generation ? (
          header
        ) : (
          <Header
            agent={agent}
            preview={preview}
            isLoading={isLoading}
            messages={messages}
            setMessages={setMessages}
            docs={docs}
          />
        )
      }
      className="w-full"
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
      prompt_generation={prompt_generation}
    />
  );
}
