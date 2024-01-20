"use client";

import _ from "lodash";

import { Agent } from "@/types/common";
import { useChat } from "ai/react";
import ChatActions from "./ChatActions";
import ChatSendForm from "./ChatSendForm";
import ChatHeader from './ChatHeader'
import ChatView from './ChatView'
import { Info } from "lucide-react";
import bg from "@/public/aleria.png";

import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { del, setAgent } from "@/app/actions";
import { FormEvent, useEffect } from "react";
import useChatAutoScroll from "./useChatAutoScroll";

interface ChatProps {
  id?: string;
  agent?: Agent;
  preview?: boolean;
}

export default function Chat({ id, agent, preview }: ChatProps) {
  const router = useRouter();
  const { instructions, knowledge, history } = agent || {}
  const {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    isLoading,
    setMessages,
    error,
    reload,
  } = useChat({
    body: { agent },
    api: "/api/chat",
    initialMessages: history,
  });

  useEffect(() => {
    console.log({ agent });
  }, [agent]);


  async function onDelete() {
    if (id && confirm("Do you really want to delete?")) {
      try {
        await del(id);
      } catch (err) {
        console.log('error occured while deleting agent: ', err)
        throw err;
      }
      router.push("/");
    }
  }

  async function onClear() {
    if (confirm("Do you really want to clear?")) {
      if (id && agent) {
        try {
          await setAgent(id, {
            ...agent,
            history: [],
          });
          setMessages([]);
        } catch (err) {
          console.log('error occured while clearing history: ', err);
          throw err;
        }
      }
    }
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: "smooth",
    });

    handleSubmit(e);
  }

  // function like({ index, ...message }: any) {
  //   const prevMessage = messages[index - 1];
  //   const sample = `User: ${prevMessage.content}. Correct answer: ${message.content}`;

  //   const file = new File(
  //     [sample],
  //     `rhlf-${nanoid()}-${prevMessage.content}.txt`,
  //     { type: "text/plain" }
  //   );

  //   agent && uploadKnowledge(file, agent);
  // }

  useChatAutoScroll(isLoading, messages);

  return (
    <div
      className={cn(
        "h-full w-full flex flex-col justify-between bg-no-repeat bg-center transition-all"
      )}
      style={{
        backgroundImage: messages.length < 1 ? `url(${bg.src})` : "none",
        backgroundSize: 300,
      }}
    >
      <div>
        <div className="sticky z-10 top-0 p-4 backdrop-blur-md">
          <div className="flex justify-between">
            <div className="flex flex-col gap-2">
              <div className="flex items-center">
                <h1 className="text-3xl font-bold">{agent?.name}</h1>
                <div className="flex flex-col gap-2 ml-2">
                  <p className="ml-2 mt-1 text-xs text-muted-foreground flex">
                    <Info className="mr-1" size={16} />{" "}
                    {_.uniqBy(knowledge, "name").length} docs
                  </p>
                </div>
              </div>
            </div>
            <ChatActions
              error={error}
              isLoading={isLoading}
              reload={reload}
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
        <ChatView messages={messages} isLoading={isLoading} />
      </div>
      <ChatSendForm
        onSubmit={onSubmit}
        inputValue={input}
        onChange={handleInputChange}
        agent={agent}
        preview={preview}
        isLoading={isLoading}
      />
    </div>
  );
}
