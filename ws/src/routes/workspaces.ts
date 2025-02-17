import {
  addStep,
  createWorkspace,
  deleteStep,
  deleteStrategy,
  deleteWorkspace,
  getStrategies,
  getWorkspace,
  getWorkspacesWithChatList,
  makeStrategy,
  pinStrategy,
  pinWorkspace,
  publishWorkspace,
  renameWorkspace,
  revertWorkspace,
  setSteps,
  Step,
  updateStep,
  type CreateWorkspacePayload,
} from "@aleria/db";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import { io } from "..";
import {
  onCompleted,
  type Payload as CompletedPayload,
} from "../workspaces/completed";
import {
  executePlan,
  type Payload as ExecutePayload,
} from "../workspaces/execute";
import {
  createPlan,
  onPlanAndExecute,
  type Payload as PlanPayload,
} from "../workspaces/plan";

export const workspaces = new Hono()
  .get("/", async (c) => {
    const user = c.var.user;
    const workspaces = await getWorkspacesWithChatList(user.id);
    return c.json({ workspaces }, 200);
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
  .get("/:workspaceId", async (c) => {
    const id = c.req.param("workspaceId");
    const workspace = await getWorkspace(id);
    return c.json({ workspace }, 200);
  })
  .post("/create", async (c) => {
    const user = c.var.user;
    const { prompt, strategyId } =
      await c.req.json<Omit<CreateWorkspacePayload, "userId">>();

    const workspace = await createWorkspace({
      prompt,
      strategyId,
      userId: user.id,
    });

    io.to(`user-${user.id}`).emit("workspace_created", { userId: user.id });

    return c.json({ workspace }, 201);
  })
  .delete("/:workspaceId", async (c) => {
    const user = c.var.user;
    const id = c.req.param("workspaceId");

    await deleteWorkspace(id);

    io.to(`user-${user.id}`).emit("workspace_deleted", { userId: user.id });

    return c.json({ message: "Workspace deleted" }, 200);
  })
  .post(
    "/:workspaceId/pin",
    zValidator(
      "json",
      z.object({
        isPinned: z.boolean(),
      }),
    ),
    async (c) => {
      const id = c.req.param("workspaceId");
      const { isPinned } = await c.req.json();

      await pinWorkspace(id, isPinned);
      return c.json({ message: "Workspace pinned" }, 200);
    },
  )
  .post("/:workspaceId/steps", async (c) => {
    const workspaceId = c.req.param("workspaceId");
    const [step] = await addStep(workspaceId);
    return c.json({ step }, 201);
  })
  .put(
    "/:workspaceId/steps",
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
          workspaceId: z.string(),
        }),
      ),
    ),
    async (c) => {
      const workspaceId = c.req.param("workspaceId");
      const { steps: newSteps } = await c.req.json<{ steps: Step[] }>();

      await setSteps(workspaceId, newSteps);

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
  .post("/:workspaceId/revert", async (c) => {
    const id = c.req.param("workspaceId");
    await revertWorkspace(id);
    return c.json({ message: "Workspace reverted" }, 200);
  })
  .post(
    "/:workspaceId/rename",
    zValidator(
      "json",
      z.object({
        name: z.string(),
      }),
    ),
    async (c) => {
      const id = c.req.param("workspaceId");
      const { name } = await c.req.json();
      await renameWorkspace(id, name);
      return c.json({ message: "Workspace renamed" }, 200);
    },
  )
  .post("/:workspaceId/strategy", async (c) => {
    const id = c.req.param("workspaceId");
    const user = c.var.user;

    const [strategy] = await makeStrategy(id, user.id);

    return c.json({ strategy }, 201);
  })
  .post("/:workspaceId/publish", async (c) => {
    const id = c.req.param("workspaceId");
    await publishWorkspace(id);
    return c.json({ message: "Workspace published" }, 200);
  })
  .post("/plan", async (c) => {
    const user = c.var.user;
    const body = await c.req.json<PlanPayload>();

    await createPlan({ payload: body, userId: user.id });

    return c.json({ message: "workspace plan created" }, 200);
  })
  .post("/execute", async (c) => {
    const user = c.var.user;
    const body = await c.req.json<ExecutePayload>();

    await executePlan({ payload: body, userId: user.id });

    return c.json({ message: "workspace start executing plan" }, 200);
  })
  .post("/plan-and-execute", async (c) => {
    const user = c.var.user;
    const body = await c.req.json<PlanPayload>();

    await onPlanAndExecute({
      workspaceId: body.workspaceId,
      prompt: body.prompt,
      model: body.model,
      userId: user.id,
    });

    return c.json(
      { message: "workspace created plan and start executing" },
      200,
    );
  })
  .post("/completed", async (c) => {
    const body = await c.req.json<CompletedPayload>();
    await onCompleted(body);
    return c.json({ message: "workspace completed" }, 200);
  });

export type WorkspacesRoute = typeof workspaces;
