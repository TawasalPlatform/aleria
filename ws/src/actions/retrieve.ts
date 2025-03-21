import {
  chats,
  db,
  docs,
  getAppDocIds,
  getChatDocsWithChunks,
  getChunksByName,
  getDocsByVector,
} from "@aleria/db";
import { generateEmbedding } from "@aleria/web/lib/generate-embedding";
import { Shot, createAction } from "@aleria/ws/src/actions/utils/create";
import { getExample } from "@aleria/ws/src/actions/utils/getExample";
import { ulogger } from "@aleria/ws/src/actions/utils/logger";
import { eq } from "drizzle-orm";

type Params = {
  query: string;
  fileName?: string;
};

type Result = {
  files: {
    name: string | null;
    rawData: string | null;
    path: string;
  }[];
};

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

export async function getDocIds(
  userId: string,
  chatId: string | undefined | null,
) {
  if (chatId) {
    const chat = await db.query.chats.findFirst({
      where: eq(chats.id, chatId),
    });

    if (chat?.kind === "dataroom") {
      const documents = await getAppDocIds(chatId);
      return documents.map(({ id }) => id);
    }

    const docs = await getChatDocsWithChunks(chatId);
    return docs.map(({ id: docId }) => docId);
  }

  if (!chatId) {
    return (
      await db.query.docs.findMany({ where: eq(docs.userId, userId) })
    ).map(({ id }) => id);
  }
}

export const retrieve = createAction<Params, Result>({
  name: "retrieve",
  prompt:
    "use this function if user asks anything about contents in files or documents, this is function of search in them. this action call usable only for document files. for sql tables use only sql query.",

  schema: {
    query: "(required) query, just plain query for search",
    fileName:
      "(optional) exact name of file from 'Here is folder hierarchy' section, use only if you want to narrow search into this file. otherwise dont use.",
  },

  shots,

  action: async function (payload) {
    const { chatId, userId, params } = payload;
    const logger = ulogger({ id: userId });

    try {
      const embedding = params.query
        ? await generateEmbedding("query", [params.query])
        : undefined;

      if (!embedding) {
        return { error: "no embedding for this query", instructions: "" };
      }

      const docIds = params?.fileName
        ? await getChunksByName(params.fileName, userId, chatId)
        : await getDocIds(userId, chatId);

      if (!docIds && params?.fileName) {
        throw Error("bad filename");
      }

      logger.debug("retrieve → docids", {
        query: params.query,
        docIds,
      });

      const documents =
        (await getDocsByVector(embedding.data[0], docIds)) || [];

      return {
        result: {
          files: documents.map((doc) => ({
            name: doc.name,
            path: `${process.env.PUBLIC_URL}/chats/${chatId}#${(doc?.name || "").replaceAll(" ", "-")}`,
            rawData: doc.rawData,
          })),
          instructions:
            'include original text in [doc name (exact as provided – with page number etc)](original link "original exact quote you used word by word symbol by symbol, not title of website") right after word by inline. it will be used as a reference for the user, so inline it in your text, dont list as separate bullet points. ALWAYS INLINE LITTLE EXACT QUOTES WHERE YOU REFERENCED, NEVER DUMP RAWDATA AT ONCE. YOU NEED TO PUT QUOTE AS ALT FOR THE LINK, YOUR RESPONSE MUST BE RESPONSE NOT QUOTATIONS. IT IS IMPORTANT FOR CORRECT INTERFACE RENDERING',
        },
      };
    } catch (error: any) {
      logger.error("error retrieving docs: ", { error });

      return {
        error: error?.message,
        instructions: `try modifying your search query "${params.query}" to find relevant documents`,
      };
    }
  },
});
