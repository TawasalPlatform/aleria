import { Shot, createAction } from "@aleria/actions/src/utils/create";
import { getExample } from "@aleria/actions/src/utils/getExample";
import { ulogger } from "@aleria/actions/src/utils/logger";
import { db, docs } from "@aleria/db";
import { and, eq, like } from "drizzle-orm";

type Params = {
  docId: string;
  docName: string;
  pageNumber: string;
};

type Result = {
  id: string;
  name: string | null;
  kind:
    | "file"
    | "folder"
    | "chunk"
    | "url"
    | "email"
    | "email_attachment"
    | "sqltable"
    | "sqlconnection"
    | null;
  rawData: string | null;
  filePath: string;
};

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

function getQueryParams({
  docId,
  pageNumber,
  docName,
}: {
  docId?: string;
  pageNumber: number | string;
  docName?: string;
}) {
  if (docId) {
    return and(
      eq(docs.parentDocId, docId),
      like(docs.name, `${pageNumber} page of%`),
      eq(docs.kind, "chunk"),
    );
  }

  if (docName) {
    return and(
      eq(docs.name, docName),
      like(docs.name, `${pageNumber} page of%`),
      eq(docs.kind, "chunk"),
    );
  }
}

export const retrieve_by_page = createAction<Params, Result>({
  name: "retrieve_by_page",
  prompt:
    "Use this function if user asks you retrieve exact page (only one will be returned)",

  schema: {
    docId: "string (remember: it is doc id, not doc name)",
    docName: "string (you can pass either doc exact id or doc name)",
    pageNumber: "number",
  },

  shots,

  action: async function (payload) {
    const { chatId, userId, params } = payload;
    const logger = ulogger({ id: userId });

    try {
      logger.debug("retrieve_by_page → params", params);

      if (params.docName || params.docId) {
        const queryParams = getQueryParams(params);

        const result = await db.query.docs.findFirst({
          where: queryParams,
          columns: {
            id: true,
            name: true,
            kind: true,
            rawData: true,
            filePath: true,
          },
        });

        if (!result) {
          return {
            error: "page not found",
            instructions:
              "Please check the document ID/name and page number and try again.",
          };
        }

        return {
          result,
          instructions: "Successfully retrieved the requested page.",
        };
      }

      return {
        error: "missing doc name",
        instructions: "Please provide either a document ID or document name.",
      };
    } catch (err) {
      logger.error("Error retrieving docs: ", { err });
      return {
        error: "Error retrieving docs",
        instructions:
          "An internal error occurred while retrieving the document. Please try again later.",
      };
    }
  },
});
