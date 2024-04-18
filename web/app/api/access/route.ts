import { agents, db } from "@aleria/drizzle";
import { eq } from "drizzle-orm";

export async function POST(req: Request) {
  const { agentId } = await req?.json();

  const result = await db
    .select({
      user: agents.user,
    })
    .from(agents)
    .where(eq(agents.id, agentId));

  return Response.json({ data: result });
}
