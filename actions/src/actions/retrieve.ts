import { StrippedDoc } from "@aleria/db";
import path from "path";
import { getDefinition, getExample } from "./getExample";

export async function action(args: any) {
  const { query, agentId } = args;
  const url = new URL(
    `${process.env.PUBLIC_URL}/api/retrieve?query=${query}&agentId=${agentId}`,
  );

  const result = await fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });
  return await result.json();
}

const example = {
  name: "retrieve",
  params: {
    query: "latest LLM updates",
    agentId: "BAvJmOK",
  },
};

export const shots = [
  {
    role: "user",
    content: "do we have anything related in files?",
  },
  {
    role: "assistant",
    content: getExample(example),
  },
];

const getNotCsvs = (docs: StrippedDoc[] | null) => {
  return docs?.filter(({ filePath }) => {
    const ext = path.parse(filePath).ext.toLowerCase();

    return ext !== ".csv";
  });
};

const getSchema = (agentId: string) => ({
  function_name: "retrieve",
  params: {
    query: "query for search",
    agentId,
  },
});

const title = `Use this function if user asks anything about contents in files or documents or database, this is function of search in them ONLY USE PROVIDED AGENTID DO NOT CHANGE IT`;

export const getPrompt = (agentId: string, docs: StrippedDoc[]) => {
  const withoutCsv = getNotCsvs(docs);

  if (withoutCsv && withoutCsv?.length > 0) {
    return getDefinition(title, getSchema(agentId));
  }
};
