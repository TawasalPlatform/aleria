"use client";

import { Agent } from "@/types/common";
import { useChat } from "ai/react";
import ChatActions from "./AgentActions";
import ChatHeader from "./ChatHeader";
import View from "./View";

import { useState } from "react";
import { ChatTooltip } from "@/components/Chat/Tooltip";
import {
  onClearAgent,
  onDeleteAgent,
  onDeleteKnowledge
} from "@/components/Chat/RenderChunks/actions";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Info } from "lucide-react";
import { getExpSystemPrompt } from "./prompts";
import { SidebarHeader } from "../Sidebar/SidebarHeader";
import { Input } from "@/components/ui/input";
// import { useChat } from "@/app/webrtc/useChat";

interface ChatProps {
  id?: string;
  agent?: Agent;
  preview?: boolean;
  prompt_generation?: boolean
  header?: ReactNode;
}

export default function Chat({
  id,
  agent,
  preview,
  prompt_generation,
  header
}: ChatProps) {
  const { instructions, knowledge, history, name, actions_prompt } = agent || {};

  const [isDeletingKnowledge, setDeleting] = useState<string>("");
  const [streamStarted, setStreamStarted] = useState<boolean>(false);
  const [agentName, setAgentName] = useState<string>(name || "");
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
    initialMessages: preview ? [] : history,
    onResponse: () => {
      setStreamStarted(true);
    },
    onFinish: () => {
      setStreamStarted(false);
    },
  });

  async function onClear() {
    try {
      await onClearAgent(agent);
      setMessages([]);
    } catch (err) {
      console.log("error occured while clearing history: ", err);
      throw err;
    }
  }

  async function handleDeleteKnowledge(fileName: string) {
    try {
      setDeleting(fileName);
      await onDeleteKnowledge(fileName, agent);
    } catch (err) {
      console.log("error occurred while deleting knowledge: ", err);
      throw err;
    } finally {
      setDeleting("");
    }
  }

  return (
    <View
      header={prompt_generation ? header :
        <SidebarHeader className="border-b md:pl-4 pb-4 md:pb-0 backdrop-blur-md">
          <div>
            <div className="flex justify-between">
              <div className="flex flex-col md:flex-row md:items-center md:gap-4">
                <h1 className="text-3xl font-bold">{name}</h1>
                <ChatTooltip
                  knowledge={agent?.knowledge}
                  isDeletingKnowledge={isDeletingKnowledge}
                  onDeleteKnowledge={handleDeleteKnowledge}
                />
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger>
                      <p className="text-sm text-muted-foreground flex align-middle text-left md:text-nowrap">
                        <Info className="mr-1" size={18} /> actions prompt
                      </p>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" avoidCollisions>
                      <pre className="max-w-[600px] max-h-[400px] overflow-scroll px-4 py-4 break-words">
                        {actions_prompt ? actions_prompt : getExpSystemPrompt(
                          knowledge?.map(({ doc_id }) => doc_id) || [],
                        )}
                      </pre>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>{" "}
              </div>
              <ChatActions
                isLoading={isLoading}
                messages={messages}
                onClear={onClear}
                onDelete={async () => onDeleteAgent(agent)}
                preview={preview}
                id={id}
              />
            </div>
            <ChatHeader
              preview={preview}
              instructions={instructions}
              messages={messages}
            />
          </div>
        </SidebarHeader>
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
