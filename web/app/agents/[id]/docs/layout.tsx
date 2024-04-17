import { Upload } from "@/app/agents/[id]/docs/graph/upload";
import { auth } from "@/auth";

export default async function DocsLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { id: string };
}) {
  const userId = (await auth())?.user.id;

  return (
    <div className="px-4 py-4">
      <Upload agentId={params.id} userId={userId} />
      {children}
    </div>
  );
}
