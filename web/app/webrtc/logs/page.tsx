"use client";

import { useChat } from "../useChat";

export default function ChatPage() {
  const { logs, messages } = useChat();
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
