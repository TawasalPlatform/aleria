import { client } from "@/trigger";
import { invokeTrigger } from "@trigger.dev/sdk";
import z from "zod";

import { eq } from "drizzle-orm";

import { generateEmbedding } from "@/src/lib/embedding";
import { db, docs } from "@aleria/drizzle";

export const createEmbedding = client.defineJob({
  id: "create-embedding",
  name: "Create Embedding",
  version: "0.1.12",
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
      async () => await generateEmbedding(content),
      {
        retry: {
          limit: 3,
          factor: 2,
          minTimeoutInMs: 5000,
        },
      },
    );

    await io.runTask(`save to db`, async () => {
      const result = await db
        .update(docs)
        .set({
          embedding: embedding.data,
        })
        .where(eq(docs.id, id))
        .returning({ id: docs.id, embedding: docs.embedding });

      return { result };
    });
  },
});
