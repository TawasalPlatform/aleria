"use client";

import { Chat } from "@/components/chat";
import { Button } from "@/components/ui/button";
import { useSocket } from "@/lib/socket/client";
import { Agent, Workspace } from "@/types/common";
import { ExtendedMessage, User } from "@aleria/db";
import { Check, ChevronRight } from "lucide-react";
import { useState } from "react";

export function Execute({
  messages,
  user,
  agent,
  workspace,
}: {
  agent: Agent;
  user: User;
  messages: ExtendedMessage[];
  workspace: Workspace;
}) {
  const step = workspace.plan?.steps?.find(
    ({ agentId }) => agentId === agent.id,
  );

  const { socket } = useSocket();
  const [isNeedToCheck, setNeedToCheck] = useState<boolean>(true);
  const [isContinuing, setIsContinuing] = useState<boolean>(false);

  function start() {
    socket?.emit("workspace_execute", {
      workspaceId: workspace.id,
      agentId: step?.agentId,
    });
  }

  function summarize() {
    socket?.emit("workspace_execute", {
      workspaceId: workspace.id,
      agentId: step?.agentId,
    });
  }

  return (
    <div>
      <div className="bg-background sticky top-0 z-50">
        <header className="flex items-center justify-between pb-2 align-middle">
          <h2 className="mb-1 px-7 text-xl font-medium">{agent?.name}</h2>

          {!step?.result &&
            (step?.isStarted ? (
              <Button
                onClick={summarize}
                variant="outline"
                className="border-primary hover:bg-primary hover:text-primary-foreground rounded-full border"
              >
                summarize & go to next step <ChevronRight size={18} />
              </Button>
            ) : (
              <Button
                onClick={start}
                variant="outline"
                className="border-primary hover:bg-primary hover:text-primary-foreground flex items-center rounded-full border align-middle"
              >
                start step execution <ChevronRight size={18} />
              </Button>
            ))}
          {step?.result && (
            <h3 className="text-primary flex items-center gap-1 py-2 align-middle">
              step is completed <Check size={18} />
            </h3>
          )}
        </header>
      </div>

      <Chat
        user={user}
        agent={agent}
        initialMessages={messages}
        noHints
        noContainer
        noTextarea={!step?.isStarted}
      />
    </div>
  );
}
