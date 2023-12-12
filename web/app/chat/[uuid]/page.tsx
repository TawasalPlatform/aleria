"use client";

import Chat from "@/components/Chat";
import { Button } from "@/components/ui/button";
import { useConfigs } from "@/store/configContext";
import { Trash2, X } from "lucide-react";
import { useParams, useRouter } from "next/navigation";

export default function ChatPage() {
  const { uuid } = useParams();
  const router = useRouter();

  const { configs, dispatch } = useConfigs();
  const agent = configs.find((cfg) => cfg.id === uuid);

  function onDelete() {
    if (confirm("Do you really want to delete?")) {
      if (agent) {
        dispatch({ type: "DELETE_CONFIG", payload: agent?.id });
        router.push("/");
      }
    }
  }

  function onClear() {
    if (confirm("Do you really want to clear?")) {
      // TODO
    }
  }

  return (
    <div className="p-6 w-9/12 mx-auto">
      <div className="flex justify-between">
        <h1 className="text-3xl font-bold">{agent?.name}</h1>
        <div className="flex">
          <Button
            size="sm"
            variant="outline"
            className="text-muted-foreground mr-2"
            onClick={onClear}
          >
            <X size={16} className="mr-1" />
            Clear Chat
          </Button>
          <Button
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
      <p className="text-sm text-muted-foreground mt-4">
        {agent?.instructions}
      </p>

      <Chat config={agent} />
    </div>
  );
}
