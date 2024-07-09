import { getDefinition } from "@/src/utils/getExample";

const schema = {
  function_name: "execute_code",
  params: {
    code: "code",
  },
};

export async function action(args: typeof schema.params) {
  const { code } = args;

  const response = await fetch("http://localhost:8080", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ code }),
  });

  return await response.json();
}

export const prompt = getDefinition("Python code execution", schema);
