import { client } from "@/trigger";
import { db, docs } from "@aleria/db";
import { invokeTrigger } from "@trigger.dev/sdk";
import { eq } from "drizzle-orm";
import workerpool from "workerpool";
import z from "zod";

const pool = workerpool.pool({
  workerType: "thread",
  minWorkers: "max",
});

async function generateEmbeddingWorker(content: string) {
  try {
    const res = await fetch(
      `${process.env.TOOLS_API_URL!}/api/v1/generate-embedding`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content }),
      },
    );

    const json = await res.json();

    return json;
  } catch (e) {
    console.error(e);
  }
}

export const createEmbedding = client.defineJob({
  id: "create-embedding",
  name: "Create Embedding",
  version: "0.1.14",
  trigger: invokeTrigger({
    schema: z.object({
      id: z.string(),
      content: z.string(),
    }),
  }),
  run: async (payload, io) => {
    await io.logger.debug("payload", payload);

    const { id, content } = payload;

    const embedding = await io.runTask(
      `generate embedding`,
      async () => {
        const embedding = await pool.exec(generateEmbeddingWorker, [content]);

        console.log(pool.stats());

        return embedding;
      },
      {
        icon: "grid-4x4",
        style: {
          style: "minimal",
        },
        name: "generate embedding",
        retry: {
          limit: 3,
          factor: 1.8,
          minTimeoutInMs: 1 * 60 * 1000,
          maxTimeoutInMs: 5 * 60 * 1000,
          randomize: false,
        },
      },
    );

    await io.runTask(
      `save to db`,
      async () => {
        const result = await db
          .update(docs)
          .set({
            embedding: embedding.data,
          })
          .where(eq(docs.id, id))
          .returning({ id: docs.id, embedding: docs.embedding });

        return { result };
      },
      {
        icon: "database",
        style: {
          style: "minimal",
        },
        name: "save to database",
      },
    );
  },
});
