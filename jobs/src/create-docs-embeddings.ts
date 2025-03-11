import { db, docs, report } from "@aleria/db";
import { client } from "@aleria/jobs/src/trigger";
import { generateEmbedding } from "@aleria/web/lib/generate-embedding";
import { invokeTrigger } from "@trigger.dev/sdk";
import { eq } from "drizzle-orm";
import workerpool from "workerpool";
import z from "zod";

const pool = workerpool.pool({
  workerType: "thread",
  minWorkers: "max",
});

export const createDocsEmbeddings = client.defineJob({
  id: "create-docs-embeddings",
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
  onFailure: async (run) => {
    const { organization, project, job } = run;
    const error = run.error.message;
    const jobLink = `${process.env.NEXT_PUBLIC_TRIGGER_API_URL}/orgs/${organization.slug}/projects/${project.slug}/jobs/${job.id}/runs/${run.id}`;

    await report(
      `❓ generate embedding failed \n error: \`${error}\`\n\n[job link](${jobLink})`,
    );
  },
  run: async (payload, io) => {
    const texts = payload.map((i) => i.content);

    const embedding = await io.runTask(
      `generate embeddings`,
      async () => {
        const embedding = await pool.exec(generateEmbedding, [
          "passage",
          texts,
        ]);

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
