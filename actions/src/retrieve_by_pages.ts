import { getDocIds } from "@aleria/actions/src/retrieve";
import { Shot, createAction } from "@aleria/actions/src/utils/create";
import { getExample } from "@aleria/actions/src/utils/getExample";
import { ulogger } from "@aleria/actions/src/utils/logger";
import { db, docs } from "@aleria/db";
import { and, eq, inArray, like, or } from "drizzle-orm";

type Params = {
  docId: string;
  docName: string;
  pageNumbers: string;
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
    content: "retrieve from my document about kaluza klein theory pages 2-40",
  },
  {
    role: "assistant",
    content: getExample({
      name: "retrieve_by_pages",
      params: {
        docId: "rE4Bfmt7a",
        pageNumbers: "2-40",
      },
    }),
  },
] as Shot[];

function getQueryParams(
  from: number,
  to: number,
  {
    docId,
    docName,
  }: {
    docId?: string;
    docName?: string;
  },
  docIds?: string[],
) {
  const pages = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const filters = pages.map((page) => like(docs.name, `${page} page of%`));
  
  if (docName && filters.length > 0) {
    return and(
      like(docs.name, `%${docName}`),
      eq(docs.kind, "chunk"),
      inArray(docs.id, docIds!),
      or(...filters),
    );
  }

  if (docId) {
    return and(
      eq(docs.parentDocId, docId),
      eq(docs.kind, "chunk"),
      inArray(docs.id, docIds!),
      or(...filters),
    );
  }
}

export const retrieve_by_pages = createAction<Params, Result[]>({
  name: "retrieve_by_pages",
  prompt: "Use this function if user asks you retrieve exact pages",

  schema: {
    docId: "string (remember: it is doc id, not doc name)",
    docName: "string (you can pass either doc exact id or doc name)",
    pageNumbers:
      "string, x-y (can be one page or multiple by x-y format. if you want one page, specify as x-x)",
  },

  shots,

  action: async function (payload) {
    const { chatId, userId, params } = payload;
    const logger = ulogger({ id: userId });

    try {
      logger.debug("retrieve_by_pages → params", params);

      if (params.docName || params.docId) {
        const [from, to] = params.pageNumbers.split("-");

        if (from && to) {
          const nFrom = Number(from);
          const nTo = Number(to);

          const docIds = await getDocIds(userId, chatId);
          logger.debug("retrieve by pages → docids", {
            docIds,
          });

          const queryParams = getQueryParams(nFrom, nTo, params, docIds);
          console.debug(JSON.stringify({ queryParams }))
          const result = (await db.query.docs.findMany({
            where: queryParams,
            columns: {
              id: true,
              name: true,
              kind: true,
              rawData: true,
              filePath: true,
            },
          })) as Result[];

          if (!result) {
            return {
              error: "page not found",
              instructions: "check params and try again",
            };
          }

          return {
            result,
          };
        }

        return {
          error: "cant get from and to params",
          instructions: "pageNumbers must be in format a-b, like 4-8, 12-40",
        };
      }

      return {
        error: "missing doc name or document id",
        instructions: "provide a document id or document name",
      };
    } catch (err: any) {
      logger.error("Error retrieving docs: ", { err });

      return {
        error: err,
        instructions: "try to fix error or ask user input if needed",
      };
    }
  },
});
