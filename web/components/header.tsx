"use client";

import { clearHistory } from "@/app/agents/actions";

import { clearActiveDocs } from "@/app/agents/[id]/dataroom/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Agent } from "@/types/common";
import { Message } from "ai";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Toggle } from "@/components/ui/toggle";

import { cn } from "@/lib/utils";

import { remove, updateSettings } from "@/app/agents/actions";
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { DropdownMenu } from "@radix-ui/react-dropdown-menu";
import {
  AudioWaveform,
  File,
  FileClock,
  Folder,
  LayoutDashboardIcon,
  MoreVertical,
  SidebarIcon,
  Trash2,
  Wrench,
  X,
} from "lucide-react";
import Link from "next/link";

import { Doc } from "@/app/agents/[id]/docs/tree/page";
import { whitelist } from "@/app/auth/whitelist";
import { Alert } from "@/components/chat/alert";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useSession } from "next-auth/react";

interface Header {
  agent: Agent;
  messages: Message[];
  setMessages: (messages: Message[]) => void;
  isLoading: boolean;
  docs?: Doc[];
  isVoiceActivated: boolean;
  setVoiceActivated: (is: boolean) => void;
  model: string;
  setModel: (model: string) => void;
  setDraggable: (draggable: boolean) => void;
}

export function Header({
  agent,
  messages,
  setMessages,
  isLoading,
  docs,
  isVoiceActivated,
  setVoiceActivated,
  model,
  setModel,
  setDraggable,
}: Header) {
  const { name, id } = agent;

  const { data } = useSession();

  async function onClear() {
    try {
      await clearHistory(id);

      if (setMessages) setMessages([]);
    } catch (err) {
      console.log("error occured while clearing history: ", err);
      throw err;
    }
  }

  async function updateVoiceSetting() {
    setVoiceActivated(!isVoiceActivated);

    updateSettings(id, { voiceEnabled: !isVoiceActivated });
  }

  return (
    <div className="flex justify-between flex-row px-4 py-0.5 border-b border-border/50 backdrop-blur-md">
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
          <h1 className="text-lg md:text-2xl text-ellipsis overflow-hidden md:overflow-auto max-w-36 md:max-w-max whitespace-nowrap font-bold">
            {name}
          </h1>
        </Link>
        {docs && docs.length > 0 && (
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="sm" className="relative">
                <>
                  <File size={16} className="text-primary" />
                  <Badge
                    variant="outline"
                    className="absolute flex items-center justify-center px-1 -top-0 -right-0 bg-card border-none text-green-500 text-[8px] w-[16px] h-[16px]"
                  >
                    {docs.length}
                  </Badge>
                </>
              </Button>
            </PopoverTrigger>
            <PopoverContent>
              <div className="max-h-[300px] overflow-scroll">
                {docs?.map(({ description }) => (
                  <Badge className="text-xs mr-2 mb-2" key={id}>
                    {description}
                  </Badge>
                ))}
                {docs && docs?.length > 0 && (
                  <button
                    className="flex items-center justify-center"
                    onClick={async () => clearActiveDocs(id)}
                  >
                    <Badge className="text-xs mr-2 mb-2 hover:bg-destructive hover:text-foreground">
                      <X size={16} />
                      Clear
                    </Badge>
                  </button>
                )}
              </div>
            </PopoverContent>
          </Popover>
        )}
      </div>
      <div className="flex items-center justify-end gap-1 flex-row">
        {model === "aleria" && (
          <>
            <Toggle onPressedChange={(value) => setDraggable(value)} asChild>
              <Link href={`/agents/${id}/dashboard`}>
                <LayoutDashboardIcon size={16} className="mr-2" /> Dashboard
              </Link>
            </Toggle>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => updateVoiceSetting()}
              className={cn(
                isVoiceActivated && "text-primary hover:text-primary",
              )}
            >
              <AudioWaveform size={16} className="mr-2" /> Voice
            </Button>
            <Button size="sm" variant="ghost" asChild>
              <Link
                className="flex items-center"
                href={`/agents/${id}/dataroom`}
              >
                <Folder size={16} className="mr-2" />
                Data
              </Link>
            </Button>
          </>
        )}
        {data && whitelist.includes(data.user?.email || "") && (
          <Select value={model} onValueChange={setModel}>
            <SelectTrigger className="w-fit focus-visible:ring-transparent outline-none border-none gap-1 bg-transparent">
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
              <Link href={`/logs/agent_id:${id}`} className="flex items-center">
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
                onAccept={() => remove(id)}
              />
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
