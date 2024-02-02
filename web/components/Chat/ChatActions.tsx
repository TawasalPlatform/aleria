import { Button } from "@/components/ui/button";
import { Trash2, X, MoreVertical } from "lucide-react";
import { ChatRequestOptions, Message } from "ai";
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import React from "react";
import { DropdownMenu } from "@radix-ui/react-dropdown-menu";

interface ChatActions {
  error: Error | undefined;
  isLoading: boolean;
  reload: (
    chatRequestOptions?: ChatRequestOptions,
  ) => Promise<string | null | undefined>;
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
        <Button
          disabled={isLoading}
          size="sm"
          variant="ghost"
          className="text-muted-foreground mr-1"
          onClick={onClear}
        >
          <X size={16} className="mr-1" />
          Clear Chat
        </Button>
      )}
      {!preview && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon" className="px-2">
              <MoreVertical size={18} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onDelete}>
              <Trash2 size={16} className="mr-1" />
              Delete Agent
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}
