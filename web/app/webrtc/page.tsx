"use client";

import Chat from "@/components/Chat";
import useWebRTC from "./useWebRTC";
import { useEffect, useRef } from "react";
import { useChat } from "./useChat";
import ChatView from "@/components/Chat/ChatView";
import { Message } from "ai";

export default function ChatPage() {
  const {
    logs,
    messages,
    input,
    handleInputChange,
    handleSubmit,
    isLoading,
    setMessages,
    reload,
  } = useChat();
  //   {
  //   // body: { agent },
  //   // api: "/api/chat",
  //   // initialMessages: history,
  //   // onResponse: () => {
  //   //   setStreamStarted(true);
  //   // },
  //   // onFinish: () => {
  //   //   setStreamStarted(false);
  //   // },
  // }

  return (
    <>
      <ChatView
        messages={messages}
        input={input}
        handleInputChange={handleInputChange}
        handleSubmit={handleSubmit}
        isLoading={isLoading}
        agent={undefined}
        preview={undefined}
        reload={undefined}
        prompt_generation={false}
        setMessages={function (messages: Message[]): void {
          throw new Error("Function not implemented.");
        }}
        onClear={function (): void {
          throw new Error("Function not implemented.");
        }}
        streamStarted={false}
      />
      {/* <pre>{JSON.stringify({ messages, logs }, null, 2)}</pre> */}
    </>
  );
}
