import { db, generateCompletion, nodes } from "@aleria/db";
import { cronQueue } from "@aleria/ws/src/routes/workflows/jobs/cron";
import { zValidator } from "@hono/zod-validator";
import { and, eq, like } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";

export default new Hono().put(
  "/",
  zValidator(
    "param",
    z.object({
      team: z.string(),
    }),
  ),
  zValidator(
    "json",
    z.object({
      nodeId: z.string(),
      flag: z.boolean(),
    }),
  ),

  async (c) => {
    const user = c.var.user;
    const { nodeId, flag } = c.req.valid("json");

    const triggers = await db
      .select()
      .from(nodes)
      .where(and(eq(nodes.parentId, nodeId), like(nodes.type, "trigger_%")));

    for (const { type, data } of triggers) {
      if (type === "trigger_cron") {
        const pattern = await generateCompletion({
          messages: [
            {
              role: "system",
              content: `Output only a single cron schedule string, with no additional text or explanations.
                user: every 5 seconds
                you: */5 * * * * *`,
            },
            { role: "user", content: (data as { prompt: string }).prompt },
          ],
        });

        if (pattern) {
          await cronQueue.upsertJobScheduler(
            nodeId,
            { pattern, immediately: false },
            { data: { user, nodeId } },
          );
        }
      }
    }

    return c.json("activated", 200);
  },
);
