import { api } from "@/lib/hono-client";
import { Step } from "@aleria/db";

export async function getWorkflows() {
  const res = await api().workflows.$get();
  return (await res.json()).workflows as any;
}

export async function getWorkflow(workflowId: string) {
  const res = await api().workflows[":workflowId"].$get({
    param: { workflowId },
  });
  return (await res.json()).workflow;
}

export async function createWorkflow(payload: {
  prompt: string;
  strategyId?: string;
}) {
  const res = await api().workflows.create.$post({ json: payload });
  return (await res.json()).workflow;
}

export async function pinWorkflow(workflowId: string, isPinned: boolean) {
  await api().workflows[":workflowId"].pin.$post({
    param: { workflowId },
    json: { isPinned },
  });
}

export async function deleteWorkflow(workflowId: string) {
  await api().workflows[":workflowId"].$delete({
    param: { workflowId },
  });
}

export async function addStep(workflowId: string) {
  const res = await api().workflows[":workflowId"].steps.$post({
    param: { workflowId },
  });
  return (await res.json()).step;
}

export async function setSteps(workflowId: string, steps: Step[]) {
  await api().workflows[":workflowId"].steps.$put({
    param: { workflowId },
    json: steps,
  });
}

export async function updateStep(
  stepId: string,
  updates: { name?: string; details?: string },
) {
  const res = await api().workflows.steps[":stepId"].$patch({
    param: { stepId },
    json: updates,
  });
  return (await res.json()).step;
}

export async function deleteStep(stepId: string) {
  await api().workflows.steps[":stepId"].$delete({
    param: { stepId },
  });
}

export async function revertWorkflow(workflowId: string) {
  await api().workflows[":workflowId"].revert.$post({
    param: { workflowId },
  });
}

export async function getStrategies() {
  const res = await api().workflows.strategies.$get();
  return (await res.json()).strategies;
}

export async function deleteStrategy(id: string) {
  await api().workflows.strategies[":id"].$delete({
    param: { id },
  });
}

export async function pinStrategy(id: string, isPinned: boolean) {
  await api().workflows.strategies[":id"].pin.$post({
    param: { id },
    json: { isPinned },
  });
}

export async function makeStrategy(workflowId: string) {
  const res = await api().workflows[":workflowId"].strategy.$post({
    param: { workflowId },
  });
  return (await res.json()).strategy;
}

export async function publishWorkflow(workflowId: string) {
  await api().workflows[":workflowId"].publish.$post({
    param: { workflowId },
  });
}

export async function createPlan(payload: {
  workflowId: string;
  prompt: string;
  model: string;
}) {
  await api().workflows.plan.$post({ json: payload });
}

export async function executePlan(payload: {
  workflowId: string;
  model: string;
}) {
  await api().workflows.execute.$post({ json: payload });
}

export async function planAndExecute(payload: {
  workflowId: string;
  prompt: string;
  model: string;
}) {
  await api().workflows["plan-and-execute"].$post({ json: payload });
}

export async function completeWorkflow(payload: { workflowId: string }) {
  await api().workflows.completed.$post({ json: payload });
}
