import { getDefinition, getExample } from "../../utils/getExample";

const example = {
  name: "search",
  params: { query: "updates on arxiv 'thermodynamic'" },
};

export const shots = [
  {
    role: "user",
    content: "search online about recent arxiv papers on thermodynamic",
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
