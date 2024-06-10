import DocumentList from "@/app/(main)/agents/[id]/dataroom/document-list";

import Link from "next/link";

import { ClearButton } from "@/app/(main)/agents/[id]/dataroom/clear-button";
import {
  transformToHierarchyByParent,
  transformToHierarchyByPath,
} from "@/app/(main)/agents/[id]/dataroom/utils";
import { searchDocs } from "@/app/(main)/dataroom/data";
import Search from "@/app/(main)/dataroom/search";
import { Upload } from "@/app/(main)/dataroom/upload";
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
  const user = (await auth())?.user;

  const docList = search
    ? await searchDocs(search)
    : await getUserDocs(user.id);

  const activeDocs = await getAgentDocs(params.id);

  return (
    <div className="border-border/50 dark:border-border/30 bg-background absolute bottom-0 left-0 right-0 top-0 z-50 h-screen max-w-[420px] grow basis-[420px] overflow-hidden border-l md:static md:z-0">
      <header className="border-border/50 dark:border-border/30 flex items-center justify-between border-b py-1 pl-4 pr-1">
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
      <section className="relative flex h-full grow flex-col">
        <div className="h-full overflow-y-auto pb-4">
          <div className="mb-1 mt-2 flex grow items-center justify-between px-4">
            <h4 className="text-lg font-semibold">Selected</h4>
            {activeDocs.length > 0 && <ClearButton agentId={params.id} />}
          </div>
          {activeDocs.length > 0 ? (
            transformToHierarchyByParent(activeDocs).map((node, index) => (
              <DocumentList
                active
                key={index}
                node={node}
                agentId={params.id}
              />
            ))
          ) : (
            <p className="text-muted-foreground/50 px-2 text-sm">
              You can add docs by dropping them into chat
            </p>
          )}

          <Separator className="bg-border/50 my-2" />

          <div className="mb-2 flex items-center gap-2 px-4 pt-2">
            <Search />
            <Upload />
          </div>
          {transformToHierarchyByPath(docList).map((node, index) => (
            <DocumentList
              key={index}
              node={node}
              agentId={params.id}
              userId={user.id}
            />
          ))}
          {/* <h4 className="text-lg font-semibold">My Files</h4>
          <ObjectList list={objectList} /> */}
        </div>
      </section>
    </div>
  );
}
