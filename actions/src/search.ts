import { Shot, createAction } from "@aleria/actions/src/utils/create";
import { getExample } from "@aleria/actions/src/utils/getExample";
import { ulogger } from "@aleria/actions/src/utils/logger";
import { Source } from "@aleria/web/types/common";
import { getJson } from "serpapi";

const shots = [
  {
    role: "user",
    content: "search online about recent arxiv papers on thermodynamic",
  },
  {
    role: "assistant",
    content: getExample({
      name: "search",
      params: { query: "updates on arxiv 'thermodynamic'" },
    }),
  },
] as Shot[];

export const search = createAction({
  name: "search",
  prompt: "Online search",

  schema: {
    query: "query",
  },

  shots,

  action: async function (payload) {
    const { params, userId } = payload;
    const logger = ulogger({ id: userId });

    logger.debug(`search online payload:`, { payload });

    try {
      const query = typeof params === "string" ? params : params?.query;

      logger.debug("search query: ", { query });

      const response = await getJson({
        engine: "google",
        api_key:
          "56f86065b4ef67d084b618aca83a19620aecf972550c100d96ff0b8445938fa0",
        q: query,
        location: "Abu Dhabi",
      });

      const result: Record<string, any> = {};

      if (response?.top_stories_serpapi_link) {
        const res = await getJson({
          engine: "google",
          api_key:
            "56f86065b4ef67d084b618aca83a19620aecf972550c100d96ff0b8445938fa0",
          q: query,
          location: "Abu Dhabi",
          tbm: "nws",
        });

        result["news_results"] = res.news_results;
      }

      result["organic"] = response?.organic_results?.map(
        ({ title, link, snippet }: Source) => ({
          title,
          link,
          snippet,
        }),
      );
      return result;
    } catch (err) {
      logger.debug("search online error: ", { err });

      return { error: "Search online errored" };
    }
  },
});
