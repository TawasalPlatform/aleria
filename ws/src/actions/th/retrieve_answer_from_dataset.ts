import {
  chats,
  db,
  docs,
  getAppDocIds,
  getChatDocsWithChunks,
  getDocsByVectorWithoutMetadata,
} from "@aleria/db";
import { generateEmbedding } from "@aleria/web/lib/generate-embedding";
import { Shot, createAction } from "@aleria/ws/src/actions/utils/create";
import { getExample } from "@aleria/ws/src/actions/utils/getExample";
import { ulogger } from "@aleria/ws/src/actions/utils/logger";
import { eq } from "drizzle-orm";

type Params = {
  query: string;
};

type Result = {
  rawData?: string | null;
};

const shots = [
  {
    role: "user",
    content:
      "35) Everything that is transparent and a wumpus is a sterpus. Everything that is nervous and a tumpus is a numpus. Everything that is blue and a gorpus is a zumpus. Everything that is slow and a vumpus is a gorpus. Everything that is floral and a zumpus is a wumpus. Everything that is snowy and a wumpus is a dumpus. Everything that is hot and a gorpus is a rompus. Everything that is sweet and a vumpus is a brimpus. Everything that is liquid and a zumpus is a yumpus. Fae is a zumpus. Fae is a gorpus. Fae is a tumpus. Fae is liquid. Fae is snowy. Fae is blue. Fae is hot. Fae is floral. Prove: Fae is snowy and a wumpus.",
  },
  {
    role: "assistant",
    content: getExample({
      name: "retrieve",
      params: {
        query:
          "35) Everything that is transparent and a wumpus is a sterpus. Everything that is nervous and a tumpus is a numpus. Everything that is blue and a gorpus is a zumpus. Everything that is slow and a vumpus is a gorpus. Everything that is floral and a zumpus is a wumpus. Everything that is snowy and a wumpus is a dumpus. Everything that is hot and a gorpus is a rompus. Everything that is sweet and a vumpus is a brimpus. Everything that is liquid and a zumpus is a yumpus. Fae is a zumpus. Fae is a gorpus. Fae is a tumpus. Fae is liquid. Fae is snowy. Fae is blue. Fae is hot. Fae is floral. Prove: Fae is snowy and a wumpus.",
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

    const docs = await getChatDocsWithChunks(chatId);
    return docs.map(({ id: docId }) => docId);
  }

  if (!chatId) {
    return (
      await db.query.docs.findMany({ where: eq(docs.userId, userId) })
    ).map(({ id }) => id);
  }
}

export const retrieve_answer_from_dataset = createAction<Params, Result[]>({
  name: "retrieve_answer_from_dataset",
  prompt:
    "use this function always, YOU ARE NOT USEFUL IF YOU DONT USE THIS FUNCTION!!!",

  schema: {
    query: "message of user as is",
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
        return {
          error: "error generating query",
          instructions:
            "was error with generating embedding for query, try again this action call",
        };
      }

      const docIds = await getDocIds(
        "b927316c-56e8-4402-8d92-a01f9a6bcbdb",
        "nbqkyDw",
      );

      logger.debug("retrieve → docs", {
        query: params.query,
        docIds,
      });

      const result =
        (await getDocsByVectorWithoutMetadata(embedding.data[0], docIds)) || [];

      return {
        result,
        instructions: "use this as source to answer questions",
      };
    } catch (error: any) {
      logger.error("Error retrieving docs: ", { error });

      return {
        error: error?.message,
        instructions: `try to fix this error ${error?.message} or ask user for additional input if this error unfixable by yourself`,
      };
    }
  },
});
