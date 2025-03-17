import { Flow } from "@/app/(main)/[team]/workflows/flow";
import { db, edges as edgesSchema, nodes as nodesSchema } from "@aleria/db";
import { and, eq, inArray, or } from "drizzle-orm";

import { Edge, Node } from "@xyflow/react";

export const dynamic = "force-dynamic";

export default async function Workflow({
  params,
}: {
  params: Promise<{ team: string }>;
}) {
  const { team } = await params;

  const nodes = (await db
    .select()
    .from(nodesSchema)
    .where(and(eq(nodesSchema.teamId, team)))) as Node[];

  const nodeIds = nodes.map(({ id }) => id);
  const edges = (await db
    .select()
    .from(edgesSchema)
    .where(
      or(
        inArray(edgesSchema.source, nodeIds),
        inArray(edgesSchema.target, nodeIds),
      ),
    )) as Edge[];

  return <Flow init={{ nodes, edges }} />;
}
