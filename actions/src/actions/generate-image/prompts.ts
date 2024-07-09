import { getDefinition } from "../../utils/getExample";

const schema = {
  function_name: "generate_image",
  params: {
    prompt: "prompt",
  },
};

export const prompt = getDefinition(
  "Image generation. Don't use if not explicitly asked",
  schema,
);
