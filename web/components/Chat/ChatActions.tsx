import { Button } from "@/components/ui/button";
import { Trash2, X, MoreVertical } from "lucide-react";
import { Message } from "ai";
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import React from "react";
import { DropdownMenu } from "@radix-ui/react-dropdown-menu";
import { Alert } from "@/components/Chat/Alert";

interface ChatActions {
  isLoading: boolean;
  messages: Message[];
  onClear: () => void;
  onDelete: () => void;
  preview: boolean | undefined;
}

export default function ChatActions(props: ChatActions) {
  const { messages, preview, isLoading, onClear, onDelete } = props;
  return (
    <div className="flex gap-4 items-center">
      {messages.length > 0 && (
        <Alert
          btn={
            <Button
              disabled={isLoading}
              size="sm"
              variant="ghost"
              className="text-muted-foreground mr-1"
            >
              <X size={16} className="mr-1" />
              Clear Chat
            </Button>
          }
          title={'Do you really want to clear chat?'}
          onAccept={onClear}
        />
      )}
      {!preview && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon" className="px-2">
              <MoreVertical size={18} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={e => e.preventDefault()}>
              <Alert
                btn={
                  <div className="flex items-center">
                    <Trash2 size={16} className="mr-1" />
                    Delete Agent
                  </div>
                }
                title={'Do you really want to delete this agent?'}
                onAccept={onDelete}
              />
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}
