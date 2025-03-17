import { redis, Run, User } from "@aleria/db";
import { createRunAndExecute } from "@aleria/ws/src/routes/workflows/runs";
import { Queue, Worker } from "bullmq";
import z from "zod";

export const schema = z.object({
  run: z.custom<Run>(),
  user: z.custom<User>(),
  id: z.string(),
  type: z.string(),
  data: z.any(),
});

export const cronSchema = z.object({
  user: z.custom<User>(),
  nodeId: z.string(),
});

export const cronQueue = new Queue<z.infer<typeof cronSchema>>("{crons}", {
  connection: redis.connectionOpts,
});

export const cronWorker = new Worker<z.infer<typeof cronSchema>>(
  "{crons}",
  async ({ data, id }) => {
    try {
      console.log(`Processing job ${id} at ${new Date()} with data: ${data}`);

      createRunAndExecute(data.nodeId);
    } catch (error) {
      console.error("creating or executing scheduled run failed:", error);
    }
  },
  { connection: redis.connectionOpts, autorun: false },
);
