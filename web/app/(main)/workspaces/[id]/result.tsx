"use client";

import { Message } from "@/app/(main)/workspaces/[id]/message-box";
import { SectionHeader } from "@/app/(main)/workspaces/[id]/workspace";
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
        <SectionHeader title="Result" desc={"Compiled from all steps"} />
        <div className="flex items-center justify-center py-3">
          <Message content={content} />
        </div>
      </section>
    )
  );
}
