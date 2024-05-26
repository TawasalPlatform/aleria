"use server";

import { agentsWidgets, db } from "@aleria/drizzle";
import { eq } from "drizzle-orm";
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
  const widgetId = await db
    .delete(agentsWidgets)
    .where(eq(agentsWidgets.id, id))
    .returning({ id: agentsWidgets.id });

  revalidatePath(`/agents/${agentId}/dashboard`);

  return widgetId;
}
