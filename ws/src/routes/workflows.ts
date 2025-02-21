import {
  addStep,
  createWorkflow,
  deleteStep,
  deleteStrategy,
  deleteWorkflow,
  getStrategies,
  getWorkflow,
  getWorkflowsWithChatList,
  makeStrategy,
  pinStrategy,
  pinWorkflow,
  publishWorkflow,
  renameWorkflow,
  revertWorkflow,
  setSteps,
  Step,
  updateStep,
  type CreateWorkflowPayload,
} from "@aleria/db";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import { io } from "..";
import {
  onCompleted,
  type Payload as CompletedPayload,
} from "../workflows/completed";
import {
  executePlan,
  type Payload as ExecutePayload,
} from "../workflows/execute";
import {
  createPlan,
  onPlanAndExecute,
  type Payload as PlanPayload,
} from "../workflows/plan";

export const workflows = new Hono()
  .get("/", async (c) => {
    const user = c.var.user;
    const workflows = await getWorkflowsWithChatList(user.id);
    return c.json({ workflows }, 200);
  })
  .get("/strategies", async (c) => {
    const user = c.var.user;
    const strategies = await getStrategies(user.id);
    return c.json({ strategies }, 200);
  })
  .delete("/strategies/:id", async (c) => {
    const id = c.req.param("id");
    await deleteStrategy(id);
    return c.json({ message: "Template deleted" }, 200);
  })
  .post(
    "/strategies/:id/pin",
    zValidator(
      "json",
      z.object({
        isPinned: z.boolean(),
      }),
    ),
    async (c) => {
      const id = c.req.param("id");
      const { isPinned } = await c.req.json();

      await pinStrategy(id, isPinned);
      return c.json({ message: "Template pinned" }, 200);
    },
  )
  .get("/:workflowId", async (c) => {
    const id = c.req.param("workflowId");
    const workflow = await getWorkflow(id);
    return c.json({ workflow }, 200);
  })
  .post("/create", async (c) => {
    const user = c.var.user;
    const { prompt, strategyId } =
      await c.req.json<Omit<CreateWorkflowPayload, "userId">>();

    const workflow = await createWorkflow({
      prompt,
      strategyId,
      userId: user.id,
    });

    io.to(`user-${user.id}`).emit("workflow_created", { userId: user.id });

    return c.json({ workflow }, 201);
  })
  .delete("/:workflowId", async (c) => {
    const user = c.var.user;
    const id = c.req.param("workflowId");

    await deleteWorkflow(id);

    io.to(`user-${user.id}`).emit("workflow_deleted", { userId: user.id });

    return c.json({ message: "Workflow deleted" }, 200);
  })
  .post(
    "/:workflowId/pin",
    zValidator(
      "json",
      z.object({
        isPinned: z.boolean(),
      }),
    ),
    async (c) => {
      const id = c.req.param("workflowId");
      const { isPinned } = await c.req.json();

      await pinWorkflow(id, isPinned);
      return c.json({ message: "Workflow pinned" }, 200);
    },
  )
  .post("/:workflowId/steps", async (c) => {
    const workflowId = c.req.param("workflowId");
    const [step] = await addStep(workflowId);
    return c.json({ step }, 201);
  })
  .put(
    "/:workflowId/steps",
    zValidator(
      "json",
      z.array(
        z.object({
          id: z.string(),
          name: z.string(),
          createdAt: z.string(),
          updatedAt: z.string(),
          completed: z.boolean(),
          details: z.string(),
          order: z.number(),
          workflowId: z.string(),
        }),
      ),
    ),
    async (c) => {
      const workflowId = c.req.param("workflowId");
      const { steps: newSteps } = await c.req.json<{ steps: Step[] }>();

      await setSteps(workflowId, newSteps);

      return c.json({ message: "Steps updated" }, 200);
    },
  )
  .patch(
    "/steps/:stepId",
    zValidator(
      "json",
      z
        .object({
          name: z.string(),
          details: z.string(),
        })
        .partial(),
    ),
    async (c) => {
      const stepId = c.req.param("stepId");
      const updates = await c.req.json<{ name?: string; details?: string }>();

      const [step] = await updateStep(stepId, updates);

      return c.json({ step }, 200);
    },
  )
  .delete("/steps/:stepId", async (c) => {
    const stepId = c.req.param("stepId");
    await deleteStep(stepId);
    return c.json({ message: "Step deleted" }, 200);
  })
  .post("/:workflowId/revert", async (c) => {
    const id = c.req.param("workflowId");
    await revertWorkflow(id);
    return c.json({ message: "Workflow reverted" }, 200);
  })
  .post(
    "/:workflowId/rename",
    zValidator(
      "json",
      z.object({
        name: z.string(),
      }),
    ),
    async (c) => {
      const id = c.req.param("workflowId");
      const { name } = await c.req.json();
      await renameWorkflow(id, name);
      return c.json({ message: "Workflow renamed" }, 200);
    },
  )
  .post("/:workflowId/strategy", async (c) => {
    const id = c.req.param("workflowId");
    const user = c.var.user;

    const [strategy] = await makeStrategy(id, user.id);

    return c.json({ strategy }, 201);
  })
  .post("/:workflowId/publish", async (c) => {
    const id = c.req.param("workflowId");
    await publishWorkflow(id);
    return c.json({ message: "Workflow published" }, 200);
  })
  .post("/plan", async (c) => {
    const user = c.var.user;
    const body = await c.req.json<PlanPayload>();

    await createPlan({ payload: body, userId: user.id });

    return c.json({ message: "workflow plan created" }, 200);
  })
  .post("/execute", async (c) => {
    const user = c.var.user;
    const body = await c.req.json<ExecutePayload>();

    await executePlan({ payload: body, userId: user.id });

    return c.json({ message: "workflow start executing plan" }, 200);
  })
  .post("/plan-and-execute", async (c) => {
    const user = c.var.user;
    const body = await c.req.json<PlanPayload>();

    await onPlanAndExecute({
      workflowId: body.workflowId,
      prompt: body.prompt,
      model: body.model,
      userId: user.id,
    });

    return c.json(
      { message: "workflow created plan and start executing" },
      200,
    );
  })
  .post("/completed", async (c) => {
    const body = await c.req.json<CompletedPayload>();
    await onCompleted(body);
    return c.json({ message: "workflow completed" }, 200);
  });

export type WorkflowsRoute = typeof workflows;
