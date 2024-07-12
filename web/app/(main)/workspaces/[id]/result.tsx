"use client";

import { Message } from "@/app/(main)/workspaces/[id]/message-box";
import { revalidateWorkspace } from "@/lib/chat/revalidate";
import { MessageChunk } from "@/lib/chat/use-chat";
import { useSocketOn } from "@/lib/socket/client";
import { Workspace } from "@/types/common";
import { useState } from "react";

export function Result({ workspace }: { workspace: Workspace }) {
  const [stream, setStream] = useState<string>(workspace.plan?.result || "");

  const [finished, setFinished] = useState<boolean>(false);

  useSocketOn("workspace_result_stream-chunk", (chunk: MessageChunk) => {
    if (workspace.id && chunk.workspaceId === workspace.id) {
      setStream((result) => result + chunk.token);
    }
  });

  useSocketOn(
    "workspace_result_stream-finish",
    async (payload: { workspaceId: string }) => {
      if (workspace.id && payload.workspaceId === workspace.id) {
        setFinished(true);
        revalidateWorkspace(workspace.id);
      }
    },
  );

  const content = workspace.plan?.result || stream;

  return (
    content && (
      <section>
        <div className="bg-background sticky top-0 z-50">
          <header className="pb-2">
            <h2 className="mb-1 text-xl font-medium">Result</h2>
            <p className="text-muted-foreground/50 text-sm">
              Compiled from all steps
            </p>
          </header>
        </div>
        <div className="flex items-center justify-center py-3">
          <Message content={content} />
        </div>
      </section>
    )
  );
}
