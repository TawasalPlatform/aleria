import LayoutFlow from "@/app/agents/[id]/docs/graph/canvas";
import { queries } from "@aleria/drizzle";

export default async function Docs({ params }: { params: { id: string } }) {
  const agentDocs = await queries.getDocs(params.id);

  const nodes = agentDocs.map(({ docs }, index) => ({
    id: docs.id,
    type: "customNode",
    position: { x: 0, y: index * 100 },
    data: { ...docs },
  }));

  const edges = agentDocs
    .filter((doc) => doc.docs.parentDocId)
    .map((doc) => ({
      id: `e${doc.docs.id}-${doc.docs.parentDocId}`,
      source: doc.docs.parentDocId as string,
      target: doc.docs.id,
    }));

  return (
    <div className="w-screen h-screen">
      <LayoutFlow edges={edges} nodes={nodes} />
    </div>
  );
}
