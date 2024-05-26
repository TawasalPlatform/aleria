"use server";

import { agentsWidgets, db, queries } from "@aleria/drizzle";
import { revalidatePath } from "next/cache";

export async function addWidget(content: string, agentId: string) {
  const widgetId = await db
    .insert(agentsWidgets)
    .values({ agentId, content })
    .returning({ id: agentsWidgets.id });

  revalidatePath(`/agents/${agentId}/dashboard`);

  return widgetId;
}

export async function deleteWidget(id: string, agentId: string) {
  const widgetId = await queries.removeWidgets(id, agentId);

  revalidatePath(`/agents/${agentId}/dashboard`);

  return widgetId;
}
