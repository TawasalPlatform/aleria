"use client";

import { Agent, Knowledge } from "@/types/common";
import { useChat } from "ai/react";
import ChatActions from "./ChatActions";
import ChatHeader from "./ChatHeader";
import ChatView from "./ChatView";

import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { del, setAgent } from "@/app/actions";
import { useEffect, useState } from "react";
import { ChatTooltip } from "@/components/Chat/ChatTooltip";

interface ChatProps {
  id?: string;
  agent?: Agent;
  preview?: boolean;
}

export default function Chat({ id, agent, preview }: ChatProps) {
  const [isDeletingKnowledge, setDeleting] = useState<string>('')
  const router = useRouter();
  const { instructions, knowledge, history } = agent || {};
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
        console.log("error occured while deleting agent: ", err);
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
          console.log("error occured while clearing history: ", err);
          throw err;
        }
      }
    }
  }

  async function onDeleteKnowledge(fileName: string) {
    if (knowledge && agent && id) {
        const formattedKnowledge: Knowledge[] = knowledge?.filter((file) => file.name != fileName)
        setDeleting(fileName)
      try {
        await setAgent(id, {
          ...agent,
          knowledge: formattedKnowledge,
        });
      } catch (err) {
        console.log("error occured while deleting knowledge: ", err);
        throw err;
      } finally {
        setDeleting('')
      }
    }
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

  return (
    <div className={cn("w-full flex flex-col justify-between transition-all")}>
      <div>
        <div className="sticky z-10 top-0 p-4 backdrop-blur-md">
          <div className="flex justify-between">
            <div className="flex flex-col gap-2">
              <div className="flex items-center">
                <h1 className="text-3xl font-bold">{agent?.name}</h1>
                <div className="flex flex-col gap-2 ml-2">
                  <ChatTooltip
                    knowledge={agent?.knowledge}
                    isDeletingKnowledge={isDeletingKnowledge}
                    onDeleteKnowledge={onDeleteKnowledge}
                  />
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
        <ChatView
          messages={messages}
          isLoading={isLoading}
          input={input}
          handleInputChange={handleInputChange}
          handleSubmit={handleSubmit}
          agent={agent}
          preview={preview}
        />
      </div>
    </div>
  );
}
