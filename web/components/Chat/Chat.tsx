"use client";

import _ from "lodash";

import { Agent } from "@/types/common";
import { useChat } from "ai/react";
import ChatActions from "./ChatActions";
import ChatHeader from "./ChatHeader";
import ChatView from "./ChatView";
import { Info } from "lucide-react";

import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { del, setAgent } from "@/app/actions";
import { FormEvent, useEffect } from "react";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface ChatProps {
  id?: string;
  agent?: Agent;
  preview?: boolean;
}

export default function Chat({ id, agent, preview }: ChatProps) {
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
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger>
                        <p className="ml-2 mt-1 text-sm text-muted-foreground flex align-middle items-center">
                          <Info className="mr-1" size={18} />{" "}
                          {_.uniqBy(knowledge, "name").length} docs
                        </p>
                      </TooltipTrigger>
                      <TooltipContent>
                        <ul className="list-disc py-2 pl-4 flex-col gap-1">
                          {_.uniqBy(knowledge, "name").map(({ name }) => (
                            <li key={name}>{name}</li>
                          ))}
                        </ul>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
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
