import { actionsLogger } from "@/src/logger";
import { Source } from "@aleria/web/types/common";
import { getJson } from "serpapi";

type Payload = {
  userId: string;
  params: { query: string } | string;
};

export async function searchOnline(payload: Payload) {
  const { params, userId } = payload;
  const logger = actionsLogger({ id: userId });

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

    if (response?.top_stories_serpapi_link) {
      const res = await getJson({
        engine: "google",
        api_key:
          "56f86065b4ef67d084b618aca83a19620aecf972550c100d96ff0b8445938fa0",
        q: query,
        location: "Abu Dhabi",
        tbm: "nws",
      });

      return {
        news_results: res.news_results,
      };
    }

    return {
      organic: response?.organic_results?.map(
        ({ title, link, snippet }: Source) => ({
          title,
          link,
          snippet,
        }),
      ),
    };
  } catch (err) {
    logger.debug("search online error: ", { err });
    return { error: "Search online errored" };
  }
}
