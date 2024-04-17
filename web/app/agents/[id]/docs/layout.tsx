import { getAgent } from "@/app/actions";
import { Header } from "@/components/header";

import { Upload } from "@/app/agents/[id]/docs/graph/upload";
import { auth } from "@/auth";

export default async function DocsLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { id: string };
}) {
  const agent = await getAgent(params.id);
  const userId = (await auth())?.user.id;

  return (
    <>
      <div className="sticky left-0 right-0 top-0">
        <Header agent={agent} preview={false} isLoading={false} />
      </div>
      <div className="px-4 py-4">
        <Upload agentId={params.id} userId={userId} />
        {children}
      </div>
    </>
  );
}
