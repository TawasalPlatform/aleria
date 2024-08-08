import { Shot, createAction } from "@aleria/actions/src/utils/create";
import { getExample } from "@aleria/actions/src/utils/getExample";
import { ulogger } from "@aleria/actions/src/utils/logger";
import {
  chats,
  db,
  docs,
  docsToChats,
  getAppDocIds,
  getDocsByVector,
} from "@aleria/db";
import { generateEmbedding } from "@aleria/web/lib/embedding";
import { eq } from "drizzle-orm";

const shots = [
  {
    role: "user",
    content: "do we have anything related in files?",
  },
  {
    role: "assistant",
    content: getExample({
      name: "retrieve",
      params: {
        query: "recent LLM updates",
      },
    }),
  },
] as Shot[];

async function getDocIds(userId: string, chatId: string | undefined | null) {
  if (chatId) {
    const chat = await db.query.chats.findFirst({
      where: eq(chats.id, chatId),
    });

    if (chat?.kind === "dataroom") {
      const documents = await getAppDocIds(chatId);
      return documents.map(({ id }) => id);
    }

    return (
      await db.query.docsToChats.findMany({
        where: eq(docsToChats.chatId, chatId),
      })
    ).map(({ docId }) => docId);
  }

  if (!chatId) {
    return (
      await db.query.docs.findMany({ where: eq(docs.userId, userId) })
    ).map(({ id }) => id);
  }
}

export const retrieve = createAction({
  name: "retrieve",
  prompt:
    "Use this function if user asks anything about contents in files or documents or database, this is function of search in them",

  schema: {
    query: "query for search",
  },

  shots,

  action: async function (payload) {
    const { chatId, userId, params } = payload;
    const logger = ulogger({ id: userId });

    const embedding = params.query
      ? await generateEmbedding(params.query)
      : undefined;

    try {
      const docIds = await getDocIds(userId, chatId);

      logger.debug("retrieve → docs", {
        query: params.query,
        docIds,
      });

      const result = await getDocsByVector(embedding, docIds);

      return { data: result };
    } catch (err) {
      logger.error("Error retrieving docs: ", { err });
      return { error: "Error retrieving docs" };
    }
  },
});
