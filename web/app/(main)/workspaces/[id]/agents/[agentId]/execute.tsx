"use client";

import { Chat } from "@/components/chat";
import { Button } from "@/components/ui/button";
import { useSocket } from "@/lib/socket/client";
import { Agent, Workspace } from "@/types/common";
import { ExtendedMessage, User } from "@aleria/db";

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

  return (
    <div>
      <Chat user={user} agent={agent} initialMessages={messages} noHints />
      {!step?.result && (
        <div className="flex w-full justify-center">
          {step?.isStarted ? (
            <Button
              onClick={() =>
                socket?.emit("workspace_execute", {
                  workspaceId: workspace.id,
                  agentId: step?.agentId,
                })
              }
            >
              Summarize and submit
            </Button>
          ) : (
            <Button
              onClick={() =>
                socket?.emit("workspace_execute", {
                  workspaceId: workspace.id,
                  agentId: step?.agentId,
                })
              }
            >
              Start
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
