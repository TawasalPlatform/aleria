import { Sources } from "@/app/(main)/workflows/sources/[id]/sources";
import { getMe } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { translations } from "@/i18n/settings";
import { db, getChatDocs, getUserDocs, workflows } from "@aleria/db";
import { eq } from "drizzle-orm";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

export default async function WorkflowSources({
  params,
}: {
  params: { id: string };
}) {
  const t = await translations();
  const workflow = await db.query.workflows.findFirst({
    where: eq(workflows.id, params.id),
  });

  const user = await getMe();
  const docList = await getUserDocs(user.id);
  const wsDocs = await getChatDocs(params.id);

  return (
    <main className="flex h-screen flex-col md:container md:px-4">
      <h1 className="mb-2 text-2xl font-semibold">{workflow?.name}</h1>
      <Sources
        chatId={params.id}
        docList={docList}
        activeDocs={wsDocs}
        userId={user.id}
      />

      <form className="fixed bottom-0 left-0 right-0 mt-auto bg-gradient-to-b from-[#f9f9f90f] to-[#f9f9f9] py-10 text-center dark:from-[#04061200] dark:to-[#040612E6]">
        <Button className="mx-auto rounded-full" size="lg" asChild>
          <Link href={`/workflows/${params.id}`}>
            {t.goToPlan} <ChevronRight size={18} />
          </Link>
        </Button>
      </form>
    </main>
  );
}
