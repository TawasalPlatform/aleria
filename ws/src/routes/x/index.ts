import {
  db,
  edges as edgesSchema,
  messages,
  nodes as nodesSchema,
  runs as runsSchema,
} from "@aleria/db";
import { io } from "@aleria/ws/src/index";
import generate from "@aleria/ws/src/routes/x/generate";

import toggle from "@aleria/ws/src/routes/x/toggle";

import { cronQueue, cronWorker } from "@aleria/ws/src/routes/x/jobs/cron";

import { createRun, executeRun } from "@aleria/ws/src/routes/x/runs";
import { zValidator } from "@hono/zod-validator";
import { and, asc, desc, eq, inArray, notLike, or } from "drizzle-orm";
import { Hono } from "hono";
import { differenceBy } from "lodash";
import { z } from "zod";

export async function getRuns() {
  return await db.query.runs.findMany({
    orderBy: desc(runsSchema.createdAt),
  });
}

export default new Hono()

  .route("/", toggle)

  .route("/generate", generate)

  .post(
    "/",

    zValidator(
      "json",
      z.object({
        edges: z.custom<(typeof edgesSchema.$inferInsert)[]>(),
        nodes: z.custom<(typeof nodesSchema.$inferInsert)[]>(),
      }),
    ),
    async (c) => {
      const user = c.var.user;
      const team = user.settings.userId;

      const { nodes, edges } = c.req.valid("json");

      await db.transaction(async (tx) => {
        const teamNodes = await db
          .select()
          .from(nodesSchema)
          .where(and(eq(nodesSchema.teamId, team)));
        const nodeIds = teamNodes.map(({ id }) => id);

        const teamEdges = await db
          .select()
          .from(edgesSchema)
          .where(
            or(
              inArray(edgesSchema.source, nodeIds),
              inArray(edgesSchema.target, nodeIds),
            ),
          );
        const edgeIds = teamEdges.map(({ id }) => id);

        const deletedNodes = await tx
          .delete(nodesSchema)
          .where(and(eq(nodesSchema.teamId, team)))
          .returning();

        await tx.delete(edgesSchema).where(inArray(edgesSchema.id, edgeIds));

        const insertedNodes = await tx
          .insert(nodesSchema)
          .values(
            nodes.map(({ data, id, position, type, parentId }) => ({
              id,
              teamId: team,
              data,
              type,
              position,
              parentId,
            })),
          )
          .returning();

        if (edges.length > 0) {
          await tx.insert(edgesSchema).values(
            edges.map(({ id, source, target }) => ({
              id,
              source,
              target,
            })),
          );
        }

        await Promise.all(
          differenceBy(deletedNodes, insertedNodes, "id")
            .filter((node) => node.type === "trigger_cron")
            .map(async (node) => {
              const isRemoved = await cronQueue.removeJobScheduler(
                node.parentId || "",
              );
              console.log(`removed cron for node ${node.id}`, isRemoved);
            }),
        );
      });

      return c.json({ message: "saved" }, 200);
    },
  )

  .post(
    "/runs",

    zValidator(
      "json",
      z.object({
        flowId: z.string(),
      }),
    ),
    async (c) => {
      const user = c.var.user;
      const { flowId } = c.req.valid("json");

      const run = await createRun(flowId);

      return c.json(run, 200);
    },
  )

  .post(
    "/runs/start/:id",
    zValidator(
      "param",
      z.object({
        id: z.string(),
      }),
    ),

    async (c) => {
      const user = c.var.user;
      const { id } = c.req.valid("param");
      io.in(`user-${user.id}`).socketsJoin(`chat-${id}`);

      executeRun(id);
      return c.json(id, 200);
    },
  )

  .get(
    "/runs",

    async (c) => {
      const user = c.var.user;

      const runs = await db.query.runs.findMany({
        orderBy: desc(runsSchema.createdAt),
      });

      return c.json(runs, 200);
    },
  )

  .get(
    "/runs/:id",
    zValidator(
      "param",
      z.object({
        id: z.string(),
      }),
    ),
    async (c) => {
      const { id } = c.req.valid("param");
      const user = c.var.user;

      io.in(`user-${user.id}`).socketsJoin(`chat-${id}`);

      const history = await db.query.messages.findMany({
        where: and(
          eq(messages.chatId, id),
          notLike(messages.role, "%_summarized%"),
          eq(messages.archived, false),
        ),
        orderBy: asc(messages.timestamp),
        with: { user: { columns: { email: true } } },
      });

      return c.json(history, 200);
    },
  );

cronWorker.run();
