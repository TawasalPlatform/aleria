import { api } from "@/lib/hono-client";
import { Step } from "@aleria/db";

export async function getWorkspaces() {
  const res = await api().workspaces.$get();
  return (await res.json()).workspaces as any;
}

export async function getWorkspace(workspaceId: string) {
  const res = await api().workspaces[":workspaceId"].$get({
    param: { workspaceId },
  });
  return (await res.json()).workspace;
}

export async function createWorkspace(payload: {
  prompt: string;
  strategyId?: string;
}) {
  const res = await api().workspaces.create.$post({ json: payload });
  return (await res.json()).workspace;
}

export async function pinWorkspace(workspaceId: string, isPinned: boolean) {
  await api().workspaces[":workspaceId"].pin.$post({
    param: { workspaceId },
    json: { isPinned },
  });
}

export async function deleteWorkspace(workspaceId: string) {
  await api().workspaces[":workspaceId"].$delete({
    param: { workspaceId },
  });
}

export async function addStep(workspaceId: string) {
  const res = await api().workspaces[":workspaceId"].steps.$post({
    param: { workspaceId },
  });
  return (await res.json()).step;
}

export async function setSteps(workspaceId: string, steps: Step[]) {
  await api().workspaces[":workspaceId"].steps.$put({
    param: { workspaceId },
    json: steps,
  });
}

export async function updateStep(
  stepId: string,
  updates: { name?: string; details?: string },
) {
  const res = await api().workspaces.steps[":stepId"].$patch({
    param: { stepId },
    json: updates,
  });
  return (await res.json()).step;
}

export async function deleteStep(stepId: string) {
  await api().workspaces.steps[":stepId"].$delete({
    param: { stepId },
  });
}

export async function revertWorkspace(workspaceId: string) {
  await api().workspaces[":workspaceId"].revert.$post({
    param: { workspaceId },
  });
}

export async function getStrategies() {
  const res = await api().workspaces.strategies.$get();
  return (await res.json()).strategies;
}

export async function deleteStrategy(id: string) {
  await api().workspaces.strategies[":id"].$delete({
    param: { id },
  });
}

export async function pinStrategy(id: string, isPinned: boolean) {
  await api().workspaces.strategies[":id"].pin.$post({
    param: { id },
    json: { isPinned },
  });
}

export async function makeStrategy(workspaceId: string) {
  const res = await api().workspaces[":workspaceId"].strategy.$post({
    param: { workspaceId },
  });
  return (await res.json()).strategy;
}

export async function publishWorkspace(workspaceId: string) {
  await api().workspaces[":workspaceId"].publish.$post({
    param: { workspaceId },
  });
}

export async function createPlan(payload: {
  workspaceId: string;
  prompt: string;
  model: string;
}) {
  await api().workspaces.plan.$post({ json: payload });
}

export async function executePlan(payload: {
  workspaceId: string;
  model: string;
}) {
  await api().workspaces.execute.$post({ json: payload });
}

export async function planAndExecute(payload: {
  workspaceId: string;
  prompt: string;
  model: string;
}) {
  await api().workspaces["plan-and-execute"].$post({ json: payload });
}

export async function completeWorkspace(payload: { workspaceId: string }) {
  await api().workspaces.completed.$post({ json: payload });
}
