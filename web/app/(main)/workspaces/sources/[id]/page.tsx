import { Sources } from "@/app/(main)/agents/[id]/dataroom/sources";
import { getMe } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { db, getUserDocs, getWsDocs, workspaces } from "@aleria/db";
import { eq } from "drizzle-orm";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

export default async function WorkspaceSources({
  params,
  searchParams: { search },
}: {
  params: { id: string };
  searchParams: { search?: string };
}) {
  const workspace = await db.query.workspaces.findFirst({
    where: eq(workspaces.id, params.id),
  });

  const user = await getMe();
  const docList = await getUserDocs(user.id);
  const wsDocs = await getWsDocs(params.id);

  return (
    <main className="flex h-screen flex-col pt-10">
      <header className="border-border/50 mb-4 w-full border-b py-4">
        <h1 className="px-4 text-2xl font-semibold md:container">
          {workspace?.name}
        </h1>
      </header>
      <section className="flex h-full grow justify-center overflow-y-auto md:container">
        <div className="flex h-full basis-full flex-col overflow-y-auto md:basis-1/2">
          <header className="mb-4 px-4">
            <h2 className="mb-1 text-xl font-medium">Sources</h2>
            <p className="text-muted-foreground/50 text-sm">
              Add Sources by drag and drop from Dataroom
            </p>
          </header>
          <Sources
            workspaceId={params.id}
            docList={docList}
            activeDocs={wsDocs}
            userId={user.id}
          />
        </div>
      </section>
      <form className="fixed bottom-0 left-0 right-0 mt-auto bg-gradient-to-b from-[#f9f9f90f] to-[#f9f9f9] py-10 text-center dark:from-[#04061200] dark:to-[#040612E6]">
        <Button className="mx-auto rounded-full" size="lg" asChild>
          <Link href={`/workspaces/${params.id}`}>
            go to plan <ChevronRight size={18} />
          </Link>
        </Button>
      </form>
    </main>
  );
}
