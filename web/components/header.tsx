"use client";

import { onClearAgent } from "@/app/chat/actions";

import { clearActiveDocs } from "@/app/agents/[id]/dataroom/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Agent } from "@/types/common";
import { Message } from "ai";

import { onDeleteAgent } from "@/app/chat/actions";
import { Alert } from "@/components/Chat/Alert";
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { DropdownMenu } from "@radix-ui/react-dropdown-menu";
import {
  File,
  FileClock,
  Folder,
  MoreVertical,
  SidebarIcon,
  Trash2,
  Wrench,
  X,
} from "lucide-react";
import Link from "next/link";

import { DocNode } from "@/app/agents/[id]/docs/tree/page";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface Header {
  agent: Agent;
  preview: boolean | undefined;
  messages?: Message[];
  setMessages?: (messages: Message[]) => void;
  isLoading: boolean;
  docs?: DocNode[];
}

export function Header({
  agent,
  messages,
  setMessages,
  isLoading,
  docs,
}: Header) {
  const { name, id } = agent;

  async function onClear() {
    try {
      await onClearAgent(id);

      if (setMessages) setMessages([]);
    } catch (err) {
      console.log("error occured while clearing history: ", err);
      throw err;
    }
  }

  return (
    <div className="flex justify-between flex-row px-4 py-1 border-b border-border/50 backdrop-blur-3xl">
      <div className="flex items-center justify-end gap-2">
        <Button asChild size="icon" variant="ghost" className="flex md:hidden">
          <Link href={"/agents"}>
            <SidebarIcon size={20} />
          </Link>
        </Button>
        <Link href={`/agents/${id}`}>
          <h1 className="text-lg md:text-2xl text-ellipsis overflow-hidden md:overflow-auto max-w-36 md:max-w-max whitespace-nowrap font-bold">
            {name}
          </h1>
        </Link>
        {docs &&
          docs?.filter(({ doc: { isActive } }) => isActive).length > 0 && (
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                  <>
                    <File size={20} />
                    <Badge
                      variant="outline"
                      className="absolute flex items-center justify-center px-1 -top-0 -right-0 bg-card border-none text-green-500 text-[8px] w-[16px] h-[16px]"
                    >
                      {docs?.filter(({ doc: { isActive } }) => isActive).length}
                    </Badge>
                  </>
                </Button>
              </PopoverTrigger>
              <PopoverContent>
                <div className="max-h-[100px] overflow-scroll">
                  {docs?.map(({ doc: { description } }) => (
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
      <div className="flex items-center justify-end flex-row">
        <Button variant="ghost" asChild>
          <Link className="flex items-center" href={`/agents/${id}/dataroom`}>
            <Folder size={16} className="mr-2" />
            Data Room
          </Link>
        </Button>
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreVertical size={16} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link href={`/agents/${id}/edit`} className="flex items-center">
                <Wrench size={16} className="mr-2" />
                Customize
              </Link>
            </DropdownMenuItem>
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
                onAccept={() => onDeleteAgent(id)}
              />
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
