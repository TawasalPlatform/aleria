"use client";

import { Chat } from "@/components/Chat/Chat";
import { useEffect, useRef } from "react";
import View from "@/components/Chat/View";
import { Message } from "ai";
import { useChat } from "../useChat";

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
  // {
  // body: { agent },
  // api: "/api/chat",
  // initialMessages: history,
  // onResponse: () => {
  //   setStreamStarted(true);
  // },
  // onFinish: () => {
  //   setStreamStarted(false);
  // },
  // }

  return (
    <>
      <pre>{JSON.stringify({ messages, logs }, null, 2)}</pre>
    </>
  );
}
