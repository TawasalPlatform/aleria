import { db, docs } from "@aleria/db";
import { client } from "@aleria/jobs/src/trigger";
import { invokeTrigger } from "@trigger.dev/sdk";
import { eq } from "drizzle-orm";
import workerpool from "workerpool";
import z from "zod";

const pool = workerpool.pool({
  workerType: "thread",
  minWorkers: "max",
});

export async function generateEmbeddingWorker(content: string | string[]) {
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

  const json: { data: number[][] } = await res.json();

  return json;
}

export const createEmbeddings = client.defineJob({
  id: "create-embeddings",
  name: "create batch embeddings and write to docs table",
  version: "4.0.0",
  trigger: invokeTrigger({
    schema: z
      .object({
        id: z.string(),
        content: z.string(),
      })
      .array(),
  }),
  run: async (payload, io) => {
    await io.logger.debug("payload", payload);

    const contents = payload.map((i) => i.content);

    const embedding = await io.runTask(
      `generate embeddings`,
      async () => {
        const embedding = await pool.exec(generateEmbeddingWorker, [contents]);

        console.log(pool.stats());

        return embedding;
      },
      {
        name: "generate embeddings",
        retry: {
          limit: 3,
          minTimeoutInMs: 1 * 60 * 1000,
          maxTimeoutInMs: 5 * 60 * 1000,
        },
      },
    );

    if (!embedding?.data) {
      throw new Error("embedding response should not be empty");
    }

    await io.runTask(
      `save to db`,
      async () => {
        const result = await Promise.all(
          embedding.data.map((embedding, index) =>
            db
              .update(docs)
              .set({
                embedding,
              })
              .where(eq(docs.id, payload[index].id))
              .returning({ id: docs.id, embedding: docs.embedding }),
          ),
        );

        return { result };
      },
      {
        name: "save to db",
        retry: {
          limit: 3,
          minTimeoutInMs: 1 * 60 * 1000,
          maxTimeoutInMs: 5 * 60 * 1000,
        },
      },
    );
  },
});
