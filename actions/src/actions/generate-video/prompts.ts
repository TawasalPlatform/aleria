import { getDefinition } from "../../utils/getExample";

const schema = {
  function_name: "generate_video",
  params: {
    prompt: "prompt",
  },
};

export const prompt = getDefinition("Video generation", schema);
