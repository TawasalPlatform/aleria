import { createAction } from "@aleria/actions/src/utils/create";
import { ulogger } from "@aleria/actions/src/utils/logger";

type Params = {
  images: string[];
  query: string;
};

type Result = {
  result?: string;
  error?: string;
};

export const vision = createAction<Params, Result>({
  name: "vision",
  prompt:
    "Vision capabilites, When you encounter user_attachments role call this function with images array, up to 5 images, alternatively if some url contains image also call this function",
  schema: {
    query: "query",
    images: ["image_url"],
  },

  action: async function (payload) {
    const { userId, params } = payload;

    const logger = ulogger({ id: userId });

    if (!params.query) {
      return {
        error: "error performing vision action",
        message:
          "add query to your request so vision action can understand what to provide",
        instructions:
          "try again this action call but add query based on history",
      };
    }

    const response = await fetch(
      "https://api.vl.aleria.cloud/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "Qwen/Qwen2-VL-72B-Instruct-AWQ",
          messages: [
            { role: "system", content: "You are a helpful assistant." },
            {
              role: "user",
              content: [
                ...params.images.map((image) => ({
                  type: "image_url",
                  image_url: {
                    url: image,
                  },
                })),
                { type: "text", text: params.query },
              ],
            },
          ],
        }),
      },
    );

    try {
      const data = await response.json();
      const answer = data.choices[0].message.content;
      logger.log("vision action response:", {
        data: JSON.stringify(answer),
      });

      return answer;
    } catch (error: any) {
      console.error({ error, response, json: await response.json() });

      return {
        error: "error performing vision action",
        message: error.message,
      };
    }
  },
});
