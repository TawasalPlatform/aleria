import { Button } from "@/components/ui/button";
import { Trash2, X, MoreVertical, FileClock, Wrench } from "lucide-react";
import { Message } from "ai";
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import React from "react";
import { DropdownMenu } from "@radix-ui/react-dropdown-menu";
import { Alert } from "@/components/Chat/Alert";
import Link from "next/link";

interface AgentActions {
  isLoading: boolean;
  messages: Message[];
  onClear: () => void;
  onDelete: () => void;
  preview: boolean | undefined;
  id: string | undefined;
}

export default function ChatActions(props: AgentActions) {
  const { messages, preview, isLoading, onClear, onDelete, id } = props;
  return (
    <div className="flex gap-4 p-4 md:items-center">
      {!preview && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon" className="px-2">
              <MoreVertical size={18} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {messages.length > 0 && (
              <DropdownMenuItem
                onSelect={(e) => e.preventDefault()}
                disabled={isLoading}
              >
                <Alert
                  btn={
                    <div className="flex items-center">
                      <X size={16} className="mr-1" />
                      Clear Chat
                    </div>
                  }
                  title={"Do you really want to clear chat?"}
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
                  <div className="flex items-center">
                    <Trash2 size={16} className="mr-1" />
                    Delete Agent
                  </div>
                }
                title={"Do you really want to delete this agent?"}
                onAccept={onDelete}
              />
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Link href={`/agents/${id}/edit`}>
                <div className="flex items-center">
                  <Wrench size={16} className="mr-1" />
                  Customize agent
                </div>
              </Link>
            </DropdownMenuItem>
            {process.env.NODE_ENV === 'development' && (
              <DropdownMenuItem>
                <Link href={'/logs'}>
                  <div className="flex items-center">
                    <FileClock size={16} className="mr-1" />
                    Check logs
                  </div>
                </Link>
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}
