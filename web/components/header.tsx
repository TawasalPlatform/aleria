import { Button } from "@/components/ui/button";
import { Agent } from "@/types/common";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { cn } from "@/lib/utils";

import { updateSettings } from "@/app/(main)/agents/actions";
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { DropdownMenu } from "@radix-ui/react-dropdown-menu";
import {
  AudioWaveform,
  FileClock,
  Folder,
  MoreVertical,
  Podcast,
  SidebarIcon,
  Trash2,
  UserPlus2,
  Wrench,
  X,
} from "lucide-react";
import Link from "next/link";

import { whitelist } from "@/app/auth/whitelist";
import { Model } from "@/components/chat";
import { Alert } from "@/components/chat/alert";

import { useSocket } from "@/lib/chat/socket";
import { Message } from "@aleria/db";
import { useSession } from "next-auth/react";
import { toast } from "sonner";

interface Header {
  agent: Agent;
  messages: Message[];
  setMessages: (messages: Message[]) => void;
  isLoading: boolean;
  isVoiceActivated: boolean;
  setVoiceActivated: (is: boolean) => void;
  model?: Model;
  setModel?: (model: Model) => void;
}

export function Header({
  agent,
  messages,
  isLoading,
  isVoiceActivated,
  setVoiceActivated,
  model,
  setModel,
}: Header) {
  const { name, id } = agent;

  const { data: session } = useSession();
  const socket = useSocket();

  async function onClear() {
    try {
      const payload = {
        event: "chat:cleared",
        agentId: id,
        payload: {
          agentId: id,
        },
      };
      socket.send?.("chat:cleared", payload);
    } catch (err) {
      console.log("error occured while clearing history: ", err);
      throw err;
    }
  }

  async function onDelete() {
    try {
      const payload = {
        event: "agent:deleted",
        agentId: id,
        payload: {
          agentId: id,
        },
      };
      socket.send?.("agent:deleted", payload);
    } catch (err) {
      console.log("error occured while clearing history: ", err);
      throw err;
    }
  }

  async function updateVoiceSetting() {
    setVoiceActivated(!isVoiceActivated);

    updateSettings(id, { voiceEnabled: !isVoiceActivated });
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (error) {
      console.error("Failed to copy text: ", error);
    }
  };

  const handleCopyClick = () => {
    const port = window.location.port ? `:${window.location.port}` : "";
    const joinLink = `${window.location.protocol}//${window.location.hostname}${port}/agents/${agent.id}/join`;
    copyToClipboard(joinLink);
    toast.success("Invite link copied!");
  };

  const isWhitelisted =
    session && whitelist.includes(session.user?.email || "");

  return (
    <div className="border-border/50 bg-background flex flex-row justify-between border-b px-4 py-0.5 backdrop-blur-md">
      <div className="flex items-center justify-end gap-2">
        <Button
          asChild
          size="icon"
          variant="ghost"
          className="-ml-2 flex md:hidden"
        >
          <Link href={"/agents"}>
            <SidebarIcon size={20} />
          </Link>
        </Button>
        <Link href={`/agents/${id}`}>
          <h1 className="max-w-36 overflow-hidden text-ellipsis whitespace-nowrap text-lg font-bold md:max-w-max md:overflow-auto md:text-2xl">
            {name}
          </h1>
        </Link>
      </div>
      <div className="flex flex-row items-center justify-end gap-1">
        {model === "aleria" && (
          <>
            <Button size="sm" variant="ghost" onClick={handleCopyClick}>
              <UserPlus2 size={16} className="md:mr-2" />
              <span className="hidden md:block">Invite</span>
            </Button>
            {isWhitelisted && (
              <Button size="sm" variant="ghost" asChild>
                <Link
                  className="flex items-center"
                  href={`/agents/${id}/stream`}
                >
                  <Podcast size={16} className="md:mr-2" />
                  <span className="hidden md:block">Streaming</span>
                </Link>
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              onClick={() => updateVoiceSetting()}
              className={cn(
                isVoiceActivated && "text-primary hover:text-primary",
              )}
            >
              <AudioWaveform size={16} className="md:mr-2" />
              <span className="hidden md:block">Voice</span>
            </Button>
            <Button size="sm" variant="ghost" asChild>
              <Link
                className="flex items-center"
                href={`/agents/${id}/dataroom`}
              >
                <Folder size={16} className="md:mr-2" />
                <span className="hidden md:block">Data</span>
              </Link>
            </Button>
          </>
        )}
        {isWhitelisted && (
          <Select value={model} onValueChange={setModel}>
            <SelectTrigger className="w-fit gap-1 border-none bg-transparent font-medium outline-none focus-visible:ring-transparent">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="aleria">Aleria</SelectItem>
              <SelectItem value="deepseek">Aleria 🅰️</SelectItem>
            </SelectContent>
          </Select>
        )}

        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="-mr-2">
              <MoreVertical size={16} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {model === "aleria" && (
              <DropdownMenuItem asChild>
                <Link href={`/agents/${id}/edit`} className="flex items-center">
                  <Wrench size={16} className="mr-2" />
                  Customize
                </Link>
              </DropdownMenuItem>
            )}
            <DropdownMenuItem asChild>
              <Link href={`/logs/agentId:${id}`} className="flex items-center">
                <FileClock size={16} className="mr-2" />
                Inspect logs
              </Link>
            </DropdownMenuItem>
            {messages && messages.length > 0 && (
              <DropdownMenuItem
                onSelect={(e) => e.preventDefault()}
                disabled={isLoading}
              >
                <Alert
                  btn={
                    <div className="flex items-center">
                      <X size={16} className="mr-2" />
                      Clear history
                    </div>
                  }
                  title="Do you really want to clear chat?"
                  onAccept={onClear}
                />
              </DropdownMenuItem>
            )}
            <DropdownMenuItem
              onSelect={(e) => e.preventDefault()}
              disabled={isLoading}
            >
              <Alert
                btn={
                  <button className="flex items-center">
                    <Trash2 size={16} className="mr-2" />
                    Delete agent
                  </button>
                }
                title="Do you really want to delete this agent?"
                onAccept={async () => await onDelete()}
              />
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
