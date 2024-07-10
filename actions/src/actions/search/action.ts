import { sendEvent } from "@aleria/jobs/src/lib/event";
import { Source } from "@aleria/web/types/common";
import { getJson } from "serpapi";

type Payload = {
  userId: string;
  actionMessageId: string;
  model: string;
  name: string;
  params:
    | {
        query: string;
      }
    | string;
  requestId: string;
  agentId?: string | null;
};

export async function searchOnline(payload: Payload) {
  const { params, agentId, userId, actionMessageId, model, name, requestId } =
    payload;

  console.debug(`search online payload:`, { payload });

  const query = typeof params === "string" ? params : params?.query;

  console.debug("search query: ", { query });

  const search = async () => {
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
  };

  const result = await search();

  await sendEvent(
    {
      event: "action_fulfilled",
      user_id: userId,
      payload: {
        agentId,
        result,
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
