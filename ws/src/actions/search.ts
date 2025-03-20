import { Source } from "@aleria/web/types/common";
import { Shot, createAction } from "@aleria/ws/src/actions/utils/create";
import { getExample } from "@aleria/ws/src/actions/utils/getExample";
import { ulogger } from "@aleria/ws/src/actions/utils/logger";
import { getJson } from "serpapi";

type Params = {
  query: string;
};

type Result = {
  news_results?: any[];
  organic?: {
    title: string;
    link: string;
    snippet: string;
  }[];
};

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

export const search = createAction<Params, Result>({
  name: "search",
  prompt: "Online search. Use it when you need to retrieve data from internet.",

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

        result.news_results = res.news_results;
      }

      result.organic = response?.organic_results?.map(
        ({ title, link, snippet }: Source) => ({
          title,
          link,
          snippet,
        }),
      );

      return {
        result,
        instructions:
          'when you paraphrase text, include original text in [link description](original link "original exact quote you used word by word symbol by symbol, not title of website") right after word by inline. it will be used as a reference for the user, so inline it in your text, dont list as separate bullet points',
      };
    } catch (error: any) {
      logger.debug("search online error: ", { error });

      return {
        error: error?.message,
        instructions:
          "write a brief error message for the user when online search fails, DO NOT EXPOSE technical details",
      };
    }
  },
});
