import DocumentList from "@/app/agents/[id]/docs/tree/document-list";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

import { getAgent } from "@/app/actions";
import { getAgentDocs } from "@/app/agents/[id]/dataroom/actions";
import { transformToHierarchy } from "@/app/agents/[id]/dataroom/utils";
import { Upload } from "@/app/agents/[id]/docs/graph/upload";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import Link from "next/link";

export default async function Dataroom({ params }: { params: { id: string } }) {
  const agent = await getAgent(params.id);

  const agentDocs = await getAgentDocs(params.id);
  const nestedDocs = transformToHierarchy(agentDocs);

  return (
    agent && (
      <div className="h-dvh basis-[420px] overflow-hidden border-l border-border/50 grow absolute md:static z-50 md:z-0 bg-background md:bg-card top-0 bottom-0 right-0 left-0">
        <section>
          <header className="flex items-center justify-between border-b border-border/50 py-1 px-4">
            <h3 className="text-lg font-semibold">Data Room</h3>
            <Button variant="ghost" size="icon" asChild>
              <Link href={`/agents/${params.id}`}>
                <X size={18} />
              </Link>
            </Button>
          </header>
          <section className="py-2 px-2 relative">
            <Upload agentId={agent.id} userId={agent.user as string} />

            <div className="px-4 py-1 mt-2 border border-red-500 text-red-500 text-center rounded-sm text-sm">
              refresh page after upload
            </div>
            <div className="overflow-y-auto mt-4 pb-20 max-h-[90vh]">
              <ScrollArea className="pb-4">
                {nestedDocs.map((node, index) => (
                  <DocumentList key={index} node={node} agentId={agent.id} />
                ))}
                <ScrollBar orientation="horizontal" />
              </ScrollArea>
            </div>
          </section>
        </section>
      </div>
    )
  );
}
