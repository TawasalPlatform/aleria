import { getAgentDocs } from "@/app/agents/[id]/dataroom/actions";
import DocumentList from "@/app/agents/[id]/docs/tree/document-list";
import { docs } from "@aleria/drizzle";
import { transformToHierarchy } from "../../dataroom/utils";

export type Doc = typeof docs.$inferSelect;

export type ExtendedDoc = Doc & {
  isActive: boolean | null;
};

export interface DocNode {
  doc: ExtendedDoc;
  children?: DocNode[];
}

export default async function FileExplorer({
  params,
}: {
  params: { id: string };
}) {
  const agentDocs = await getAgentDocs(params.id);

  const nestedDocs = transformToHierarchy(agentDocs);

  return (
    <div className="mt-4 h-screen overflow-auto pb-48">
      {nestedDocs.map((node, index) => (
        <DocumentList key={index} node={node} agentId={params.id} />
      ))}
    </div>
  );
}
