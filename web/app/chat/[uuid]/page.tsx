"use client";

import Chat from "@/components/Chat";
import { Button } from "@/components/ui/button";
import { useConfigs } from "@/store/configContext";
import { Trash2 } from "lucide-react";
import { useParams, useRouter } from "next/navigation";

export default function ChatPage() {
  const { uuid } = useParams();
  const router = useRouter();

  const { configs, dispatch } = useConfigs();

  const agent = configs.find((cfg) => cfg.id === uuid);

  return (
    <div className="p-4 w-7/12">
      <div className="flex justify-between">
        <div>
          <h1 className="text-3xl font-bold">{agent?.name}</h1>
          <p className="text-sm text-muted-foreground mt-4">
            {agent?.instructions}
          </p>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            if (confirm("Do you really want to delete?")) {
              if (agent) {
                dispatch({ type: "DELETE_CONFIG", payload: agent?.id });
                router.push("/");
              }
            }
          }}
        >
          <Trash2 size={16} className="mr-1" />
          Delete
        </Button>
      </div>
      <Chat config={agent} />
    </div>
  );
}
