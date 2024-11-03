import { createAction } from "@aleria/actions/src/utils/create";
import { ulogger } from "@aleria/actions/src/utils/logger";

type Params = {
  images: string[];
  query: string;
};

type Result = string;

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
        error: "can't proceed without query",
        instructions:
          "add query to your request so vision action can understand what to provide",
      };
    }

    if (!params.images || params.images.length > 5) {
      return {
        error: "invalid number of images",
        instructions: "please provide 1-5 images",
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
        error: `${JSON.stringify(answer)}`,
      });

      return { result: answer };
    } catch (error: any) {
      console.error({ error, response, json: await response.json() });

      return {
        error: error?.message,
        instructions:
          "write a brief error message for the user when vision action fails, DO NOT EXPOSE technical details",
      };
    }
  },
});
