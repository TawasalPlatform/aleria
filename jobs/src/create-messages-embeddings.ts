import { db, embeddings, messagesToEmbeddings } from "@aleria/db";
import { client } from "@aleria/jobs/src/trigger";
import { generateEmbedding } from "@aleria/web/lib/generate-embedding";
import { invokeTrigger } from "@trigger.dev/sdk";
import { nanoid } from "nanoid";
import workerpool from "workerpool";
import z from "zod";

const pool = workerpool.pool({
  workerType: "thread",
  minWorkers: "max",
});

export const createMessagesEmbeddings = client.defineJob({
  id: "create-messages-embeddings",
  name: "create batch embeddings and write to embeddings table linked with messages",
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
        const embedding = await pool.exec(generateEmbedding, [
          "passage",
          contents,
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
      `save to embedding table`,
      async () => {
        const result = await Promise.all(
          embedding.data.map(async (embeddingVector, index) => {
            return await db.transaction(async (tx) => {
              try {
                const [newEmbedding] = await tx
                  .insert(embeddings)
                  .values({
                    id: nanoid(12),
                    embedding: embeddingVector,
                  })
                  .returning();

                await tx.insert(messagesToEmbeddings).values({
                  messageId: payload[index].id,
                  embeddingId: newEmbedding.id,
                });

                return {
                  messageId: payload[index].id,
                  embeddingId: newEmbedding.id,
                  embedding: embeddingVector,
                };
              } catch (error) {
                await io.logger.error("Failed to save embedding", {
                  messageId: payload[index].id,
                  error,
                });
                throw error;
              }
            });
          }),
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

    // await io.runTask(
    //   `save to db`,
    //   async () => {
    //     const result = await Promise.all(
    //       embedding.data.map((embedding, index) =>
    //         db
    //           .update(docs)
    //           .set({
    //             embedding,
    //           })
    //           .where(eq(docs.id, payload[index].id))
    //           .returning({ id: docs.id, embedding: docs.embedding }),
    //       ),
    //     );

    //     return { result };
    //   },
    //   {
    //     name: "save to db",
    //     retry: {
    //       limit: 3,
    //       minTimeoutInMs: 1 * 60 * 1000,
    //       maxTimeoutInMs: 5 * 60 * 1000,
    //     },
    //   },
    // );
  },
});
