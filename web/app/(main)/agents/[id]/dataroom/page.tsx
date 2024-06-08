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

import { Alert, AlertDescription } from "@/components/ui/alert";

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
      <header className="border-border/50 dark:border-border/30 flex items-center justify-between border-b px-2 py-1">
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
        <div className="mb-2 flex items-center gap-2 px-2 pt-2">
          <Search />
          <Upload />
        </div>
        <div className="h-full overflow-y-auto pb-4">
          <div className="mb-1 flex grow items-center justify-between px-2">
            <h4 className="text-lg font-semibold">Selected</h4>
            <ClearButton agentId={params.id} />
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
            <div className="px-2">
              <Alert className="border-muted/50">
                <AlertDescription className="text-muted-foreground/50 font-semibold">
                  You can add docs by dropping them into chat
                </AlertDescription>
              </Alert>
            </div>
          )}

          <Separator className="bg-border/50 my-4" />
          <h4 className="mb-1 px-2 text-lg font-semibold">My Files</h4>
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
