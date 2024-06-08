"use client";

import { clearActiveDocs } from "@/app/(main)/agents/[id]/dataroom/actions";
import { Alert } from "@/components/chat/alert";

export function ClearButton({ agentId }: { agentId: string }) {
  return (
    <Alert
      btn={
        <button className="hover:bg-secondary rounded-xl border px-2 py-1 text-xs font-semibold">
          Clear
        </button>
      }
      title="Do you really want to clear active docs?"
      onAccept={async () => await clearActiveDocs(agentId)}
    />
  );
}
