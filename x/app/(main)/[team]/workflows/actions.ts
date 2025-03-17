"use server";

import initApi from "@/api-client";
import { getMe } from "@/app/actions";
import { Edge, Node } from "@aleria/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function toggleWorkflow(workflowId: string, flag: boolean) {
  const api = await initApi();
  const user = await getMe();
  const team = user.settings.selectedTeamId;

  await api.workflows.$put({
    param: { team },
    json: { nodeId: workflowId, flag },
  });
}

export async function save({ edges, nodes }: { edges: Edge[]; nodes: Node[] }) {
  const api = await initApi();

  await api.workflows.$post({
    json: { edges, nodes },
  });
}

export async function run(workflowId: string) {
  const api = await initApi();
  const user = await getMe();
  const team = user.settings.selectedTeamId;

  const res = await api.workflows.runs.$post({
    json: { workflowId },
  });

  const run = await res.json();

  await api.workflows.runs.start[":id"].$post({
    param: { id: run.id },
  });

  redirect(`/${team}/runs/${run.id}`);
}

export async function generateFlow(formData: FormData) {
  const api = await initApi();
  const user = await getMe();
  const team = user.settings.selectedTeamId;

  const prompt = formData.get("prompt") as string;
  const parentId = formData.get("parentId") as string;
  const thinking = formData.get("thinking") as string;

  const res = await api.workflows.generate.$post({
    json: { prompt, parentId, model: thinking ? "aleria_thinking" : "aleria" },
  });

  const { name } = await res.json();

  revalidatePath(`/${team}/workflows`);

  return { name };
}
