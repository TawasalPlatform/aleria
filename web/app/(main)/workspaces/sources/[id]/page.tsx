import { Sources } from "@/app/(main)/workspaces/sources/[id]/sources";
import { getMe } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { translations } from "@/i18n/settings";
import { db, getChatDocs, getUserDocs, workspaces } from "@aleria/db";
import { eq } from "drizzle-orm";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

export default async function WorkspaceSources({
  params,
}: {
  params: { id: string };
}) {
  const t = await translations();
  const workspace = await db.query.workspaces.findFirst({
    where: eq(workspaces.id, params.id),
  });

  const user = await getMe();
  const docList = await getUserDocs(user.id);
  const wsDocs = await getChatDocs(params.id);

  return (
    <main className="flex h-screen flex-col pt-10">
      <header className="mb-4 w-full py-2">
        <h1 className="text-2xl font-semibold md:container">
          {workspace?.name}
        </h1>
      </header>
      <section className="flex h-full grow justify-center overflow-y-auto px-3 md:container">
        <Sources
          chatId={params.id}
          docList={docList}
          activeDocs={wsDocs}
          userId={user.id}
        />
      </section>
      <form className="fixed bottom-0 left-0 right-0 mt-auto bg-gradient-to-b from-[#f9f9f90f] to-[#f9f9f9] py-10 text-center dark:from-[#04061200] dark:to-[#040612E6]">
        <Button className="mx-auto rounded-full" size="lg" asChild>
          <Link href={`/workspaces/${params.id}`}>
            {t.workspaces.create.goToPlan} <ChevronRight size={18} />
          </Link>
        </Button>
      </form>
    </main>
  );
}
