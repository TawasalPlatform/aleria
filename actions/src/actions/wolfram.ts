import { getDefinition } from "./getExample";

export async function action({ input }: { input: string }) {
  const url = `https://www.wolframalpha.com/api/v1/llm-api?input=${input}&appid=22R4K9-5GEWPAY7AL`;

  const result = await fetch(url);
  const text = await result.text();

  return { result: text };
}

const schema = {
  function_name: "wolfram",
  params: {
    input: "query",
  },
};

export const prompt = getDefinition(
  "For any and every math, science or chemistry questions",
  schema,
);
