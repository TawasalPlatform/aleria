"use client";

import { Agent, Knowledge } from "@/types/common";
import { useChat } from "ai/react";
import ChatActions from "./ChatActions";
import ChatHeader from "./ChatHeader";
import ChatView from "./ChatView";

import { useRouter } from "next/navigation";
import { deleteAgent, updateAgent } from "@/app/actions";
import { useState } from "react";
import { ChatTooltip } from "@/components/Chat/ChatTooltip";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Info } from "lucide-react";
import { getExpSystemPrompt } from "./prompts";
import { SidebarHeader } from "../Sidebar/SidebarHeader";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
// import { useChat } from "@/app/webrtc/useChat";

interface ChatProps {
  id?: string;
  agent?: Agent;
  preview?: boolean;
  prompt_generation?: boolean
}

export default function Chat({ id, agent, preview, prompt_generation }: ChatProps) {
  const { instructions, knowledge, history, name, actions_prompt } = agent || {};

  const [isDeletingKnowledge, setDeleting] = useState<string>("");
  const [streamStarted, setStreamStarted] = useState<boolean>(false);
  const [agentName, setAgentName] = useState<string>(name || "");
  const router = useRouter();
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

  async function onDelete() {
    if (id) {
      try {
        await deleteAgent(id);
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
        await updateAgent(id, {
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
        await updateAgent(id, {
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

  async function handleChangeName() {
    if (name !== agentName && id && agent) {
      try {
        await updateAgent(id, {
          ...agent,
          name: agentName,
        });
        toast(`Agent name updated to ${agentName}`);
        router.refresh();
      } catch (err) {
        console.log(err);
        throw err;
      }
    }
  }

  return (
    <ChatView
      header={!preview &&
        <SidebarHeader className="border-b md:pl-4 pb-4 md:pb-0 backdrop-blur-md">
          <div>
            <div className="flex justify-between">
              <div className="flex flex-col md:flex-row md:items-center md:gap-4">
                <Input
                  className="text-2xl font-semibold bg-transparent border-none max-w-[200px] overflow-x-scroll"
                  onChange={(e) => setAgentName(e.target.value)}
                  value={agentName}
                  onBlur={handleChangeName}
                />
                <ChatTooltip
                  knowledge={agent?.knowledge}
                  isDeletingKnowledge={isDeletingKnowledge}
                  onDeleteKnowledge={onDeleteKnowledge}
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
                onDelete={onDelete}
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
