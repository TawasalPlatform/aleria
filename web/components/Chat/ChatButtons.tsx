"use client";

import { del } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Config } from "@/types/common";
import { Message } from "ai";
import { Trash2, X } from "lucide-react";
import { useParams, useRouter } from "next/navigation";

const AgentButtons = ({
  agent,
  setMessages,
  isLoading,
}: {
  agent: Config;
  setMessages: (messages: Message[]) => void;
  isLoading: boolean;
}) => {
  const { id } = useParams<{ id: string }>();

  const router = useRouter();

  async function onDelete() {
    if (confirm("Do you really want to delete?")) {
      await del(id);

      router.push("/");
    }
  }

  function onClear() {
    if (confirm("Do you really want to clear?")) {
      setMessages([]);
    }
  }
  return (
    <div className="flex justify-between">
      <h1 className="text-3xl font-bold">{agent?.name}</h1>
      <div className="flex">
        <Button
          disabled={isLoading}
          size="sm"
          variant="outline"
          className="text-muted-foreground mr-2"
          onClick={onClear}
        >
          <X size={16} className="mr-1" />
          Clear Chat
        </Button>
        <Button
          disabled={isLoading}
          size="sm"
          variant="outline"
          className="text-muted-foreground"
          onClick={onDelete}
        >
          <Trash2 size={16} className="mr-1" />
          Delete Agent
        </Button>
      </div>
    </div>
  );
};

export default AgentButtons;
