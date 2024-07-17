import Link from "next/link";

import { searchDocs } from "@/app/(main)/dataroom/data";
import { Sources } from "@/app/(main)/workspaces/sources/[id]/sources";
import { getMe } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { getAgentDocs, getUserDocs } from "@aleria/db";
import { ArrowUpRight, X } from "lucide-react";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function Dataroom({
  params,
  searchParams: { search },
}: {
  params: { id: string };
  searchParams: { search?: string };
}) {
  const user = await getMe();

  const docList = search
    ? await searchDocs(search)
    : await getUserDocs(user.id);

  const activeDocs = (await getAgentDocs(params.id)) || [];

  return (
    <div className="border-border/50 bg-background absolute bottom-0 left-0 right-0 top-0 z-50 h-screen grow basis-[420px] overflow-hidden border-l md:static md:z-0 md:max-w-[420px]">
      <header className="border-border/50 flex items-center justify-between border-b py-1 pl-4 pr-1">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold">Dataroom</h3>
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
      <Sources
        activeDocs={activeDocs}
        docList={docList}
        agentId={params.id}
        userId={user.id}
      />
    </div>
  );
}
