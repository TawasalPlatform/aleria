import { getDefinition } from "../../utils/getExample";

const schema = {
  function_name: "wolfram",
  params: {
    query: "query",
  },
};

export const prompt = getDefinition(
  "For any and every math, science or chemistry questions",
  schema,
);
