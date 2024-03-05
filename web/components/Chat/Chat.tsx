"use client";

import { Agent } from "@/types/common";
import { useChat } from "ai/react";
import ChatActions from "./AgentActions";
import ChatHeader from "./ChatHeader";
import View from "./View";

import { useState } from "react";
import { ChatTooltip } from "@/components/Chat/Tooltip";
import {
  handleChangeName,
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
}

export function Chat({ agent, preview }: ChatProps) {
  const { instructions, knowledge, history, name } = agent || {};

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
    body: { agent },
    api: "/api/chat",
    initialMessages: history,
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
      header={
        <SidebarHeader className="border-b md:pl-4 pb-4 md:pb-0 backdrop-blur-md">
          <div>
            <div className="flex justify-between">
              <div className="flex flex-col md:flex-row md:items-center md:gap-4">
                <Input
                  className="text-2xl font-semibold bg-transparent border-none max-w-[200px] overflow-x-scroll"
                  onChange={(e) => setAgentName(e.target.value)}
                  value={agentName}
                  onBlur={() => handleChangeName(agentName, agent)}
                />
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
                        {getExpSystemPrompt(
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
  );
}
