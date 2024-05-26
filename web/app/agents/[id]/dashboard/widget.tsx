"use client";

import { deleteWidget } from "@/app/agents/[id]/dashboard/actions";
import { Tools } from "@/app/agents/[id]/dashboard/tools";
import { Button } from "@/components/ui/button";
import { extractTools } from "@/lib/extractJsonFields";
import { Agent } from "@/types/common";
import { X } from "lucide-react";

export default function Widget({
  content,
  agent,
  id,
}: {
  content: string;
  agent: Agent;
  id: string;
}) {
  return (
    <div className="flex gap-1 w-full grow">
      <Tools tools={extractTools(content)} agent={agent} />
      <Button size="icon" variant="ghost">
        <X onClick={() => deleteWidget(id, agent.id)} size={12} />
      </Button>
    </div>
  );
}
