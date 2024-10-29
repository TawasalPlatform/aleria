import { Shot, createAction } from "@aleria/actions/src/utils/create";
import { getExample } from "@aleria/actions/src/utils/getExample";
import { ulogger } from "@aleria/actions/src/utils/logger";
import { db, docs } from "@aleria/db";
import { and, eq, like } from "drizzle-orm";

const shots = [
  {
    role: "system",
    content:
      "– you have document Towards a uniqueness theorem for static black holes in Kaluza-Klein theory with small circle size with docId rE4Bfmt7a",
  },
  {
    role: "user",
    content: "retrieve from my document about kaluza klein theory page 2",
  },
  {
    role: "assistant",
    content: getExample({
      name: "retrieve_by_page",
      params: {
        docId: "rE4Bfmt7a",
        pageNumber: 2,
      },
    }),
  },
] as Shot[];

export const retrieve_by_page = createAction({
  name: "retrieve_by_page",
  prompt:
    "Use this function if user asks you retrieve exact page (only one will be returned)",

  schema: {
    docId: "string (remember: it is doc id, not doc name)",
    pageNumber: "number",
  },

  shots,

  action: async function (payload) {
    const { chatId, userId, params } = payload;
    const logger = ulogger({ id: userId });

    try {
      logger.debug("retrieve_by_page → docids", {
        pageNumber: params.pageNumber,
        docId: params.docId,
      });

      const result = await db.query.docs.findFirst({
        where: and(
          eq(docs.parentDocId, params.docId),
          like(docs.name, `${params.pageNumber} page of%`),
          eq(docs.kind, "chunk"),
        ),
        columns: {
          id: true,
          name: true,
          kind: true,
          rawData: true,
          filePath: true,
        },
      });

      if (!result) {
        return { error: "page not found" };
      }

      return { data: result };
    } catch (err) {
      logger.error("Error retrieving docs: ", { err });
      return { error: "Error retrieving docs" };
    }
  },
});
