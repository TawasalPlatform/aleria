import { getJson } from "serpapi";
import { getDefinition, getExample } from "./getExample";

import type { Source } from "@aleria/web/types/common";

export async function action(args: { query: string }) {
  const { query } = args;

  const response = await getJson({
    engine: "google",
    api_key: "56f86065b4ef67d084b618aca83a19620aecf972550c100d96ff0b8445938fa0",
    q: query,
  });

  return {
    data: response?.top_stories?.map(
      (story: { title: string; link: string }) => ({
        title: story.title,
        link: story.link,
      }),
    ),
    organic: response.organic_results.map(
      ({ title, link, snippet }: Source) => ({
        title,
        link,
        snippet,
      }),
    ),
  };
}

const example = { name: "search", params: { query: "latest LLM updates" } };

export const shots = [
  {
    role: "user",
    content: "search online about latest LLM updates",
  },
  {
    role: "assistant",
    content: getExample(example),
  },
];

const schema = {
  function_name: "search",
  params: {
    query: "query",
  },
};

export const prompt = getDefinition("Online search", schema);
