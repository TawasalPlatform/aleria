"use client";

import Chat from "@/components/Chat";
import { Button } from "@/components/ui/button";
import { useConfigs } from "@/store/configContext";
import { useParams, useRouter } from "next/navigation";

export default function ChatPage() {
  const { uuid } = useParams();
  const router = useRouter();

  const { configs, dispatch } = useConfigs();

  const agent = configs.find((cfg) => cfg.id === uuid);

  return (
    <div className="p-8">
      <div className="w-full flex justify-between">
        <h1 className="font-bold">Using agent: {agent?.name}</h1>
        <Button
          variant="destructive"
          onClick={() => {
            if (agent) {
              dispatch({ type: "DELETE_CONFIG", payload: agent?.id });
              router.push("/");
            }
          }}
        >
          Delete
        </Button>
      </div>
      <Chat config={agent} />
    </div>
  );
}
