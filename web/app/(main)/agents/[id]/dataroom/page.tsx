import DocumentList from "@/app/(main)/agents/[id]/dataroom/document-list";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

import Link from "next/link";

import { transformToHierarchy } from "@/app/(main)/agents/[id]/dataroom/utils";
import { searchDocs } from "@/app/(main)/dataroom/data";
import Search from "@/app/(main)/dataroom/search";
import { Upload } from "@/app/(main)/dataroom/upload";
import { getAgent } from "@/app/actions";
import { auth } from "@/auth";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { getAgentDocs, getUserDocs } from "@aleria/db";
import { ArrowUpRight, X } from "lucide-react";

export default async function Dataroom({
  params,
  searchParams: { search },
}: {
  params: { id: string };
  searchParams: { search?: string };
}) {
  const agent = await getAgent(params.id);
  const user = (await auth())?.user;

  const docList = search
    ? await searchDocs(search)
    : await getUserDocs(user.id);

  const activeDocs = await getAgentDocs(params.id);

  return (
    agent && (
      <div className="h-dvh basis-[420px] overflow-hidden border-l border-border/50 dark:border-border/30 grow absolute md:static z-50 md:z-0 bg-background top-0 bottom-0 right-0 left-0">
        <section>
          <header className="flex items-center justify-between border-b border-border/50 dark:border-border/30 py-1 pl-4 pr-1">
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-semibold">Data Room</h3>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/dataroom">
                  <ArrowUpRight size={16} />
                </Link>
              </Button>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href={`/agents/${params.id}`}>
                <X size={16} />
              </Link>
            </Button>
          </header>
          <section className="py-2 px-2 relative">
            <div className="flex items-center gap-2 mb-2">
              <Search />
              <Upload />
            </div>

            <div className="overflow-y-auto mt-4 pb-20 max-h-[90vh]">
              <ScrollArea>
                <h2 className="font-semibold text-xl">Selected</h2>
                {transformToHierarchy(activeDocs).map((node, index) => (
                  <DocumentList
                    active
                    key={index}
                    node={node}
                    agentId={agent.id}
                  />
                ))}

                <Separator className="my-4 bg-border/50" />

                <h2 className="font-semibold text-xl">My files</h2>
                {transformToHierarchy(docList).map((node, index) => (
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
