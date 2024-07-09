import { type StrippedDoc } from "@aleria/db";
import path from "path";
import { getDefinition, getExample } from "../../utils/getExample";

const example = {
  name: "retrieve",
  params: {
    query: "recent LLM updates",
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

const getSchema = () => ({
  function_name: "retrieve",
  params: {
    query: "query for search",
  },
});

const title = `Use this function if user asks anything about contents in files or documents or database, this is function of search in them ONLY USE PROVIDED AGENTID DO NOT CHANGE IT`;

export const getPrompt = (docs: StrippedDoc[]) => {
  const withoutCsv = getNotCsvs(docs);

  if (withoutCsv && withoutCsv?.length > 0) {
    return getDefinition(title, getSchema());
  }
};
