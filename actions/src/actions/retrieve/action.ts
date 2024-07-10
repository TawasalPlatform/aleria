import { actionsLogger } from "@/src/logger";
import { db, docs, docsToAgents, getDocsByVector } from "@aleria/db";
import { sendEvent } from "@aleria/jobs/src/lib/event";
import { generateEmbedding } from "@aleria/web/lib/embedding";
import { eq } from "drizzle-orm";

type Payload = {
  userId: string;
  actionMessageId: string;
  model: string;
  name: string;
  params: {
    query: string;
  };
  requestId: string;
  agentId?: string | null;
};

export async function retrieveFiles(payload: Payload) {
  const { agentId, userId, actionMessageId, model, name, params, requestId } =
    payload;
  const logger = actionsLogger({ id: userId });

  const embedding = params.query
    ? await generateEmbedding(params.query!)
    : undefined;

  const retrieve = async () => {
    if (agentId) {
      try {
        const agentDocsIds = await db.transaction(async (tx) => {
          const result: string[] = [];

          const parents = await tx.query.docsToAgents.findMany({
            where: eq(docsToAgents.agentId, agentId),
            columns: { docId: true },
          });

          for (const parent of parents) {
            result.push(
              ...(
                await tx.query.docs.findMany({
                  where: eq(docs.parentDocId, parent.docId),
                  columns: { id: true },
                })
              ).map(({ id }) => id),
            );
          }

          return [...parents.map(({ docId }) => docId), ...result];
        });

        logger.debug("retrieve → agent docs", {
          query: params.query,
          agentDocs: agentDocsIds,
        });

        try {
          const result = await getDocsByVector(embedding, agentDocsIds);
          return { data: result };
        } catch (err) {
          logger.error("Error embedding search: ", { err });

          return { error: "Error searching in docs" };
        }
      } catch (err) {
        logger.error("Error getting agent docs list: ", { err });

        return { error: "Error getting agent docs list" };
      }
    }

    if (agentId === null) {
      try {
        const userDocs = await db.query.docs.findMany({
          where: eq(docs.userId, userId),
        });

        const docIds = userDocs.map(({ id }) => id);

        logger.debug("retrieve → user docs", {
          query: params.query,
          docIds,
        });

        try {
          const result = await getDocsByVector(embedding, docIds);

          return { data: result };
        } catch (err) {
          logger.error("Error embedding search: ", { err });

          return { error: "Error searching in docs" };
        }
      } catch (err) {
        logger.error("Error getting user docs list: ", { err });

        return { error: "Error getting user docs list" };
      }
    }
  };

  const result = await retrieve();

  logger.debug("retrieve → result", { result });

  await sendEvent(
    {
      event: "action_fulfilled",
      user_id: userId,
      payload: {
        agentId,
        result: { data: result?.data, error: result?.error },
        model,
        name,
        actionMessageId,
        params,
        requestId,
        user_id: userId,
      },
    },
    "user",
  );
}
