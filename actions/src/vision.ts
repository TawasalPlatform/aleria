import { createAction } from "@aleria/actions/src/utils/create";
import { ulogger } from "@aleria/actions/src/utils/logger";

type Params = {
  image_url: string;
  query: string;
};

type Result = {
  result?: string;
  error?: string;
};

export const vision = createAction<Params, Result>({
  name: "vision",
  prompt:
    "Vision capabilites, When you encounter user_attachments role call this function with image_url, alternatively if some url contains image also call this function",
  schema: {
    query: "query",
    image_url: "image_url",
  },

  action: async function (payload) {
    const { userId, params } = payload;
    const logger = ulogger({ id: userId });

    const wolfram = async () => {
      try {
        const response = await fetch(
          "https://api.vl.aleria.cloud/v1/chat/completions",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model: "Qwen2-VL-72B-Instruct",
              messages: [
                { role: "system", content: "You are a helpful assistant." },
                {
                  role: "user",
                  content: [
                    {
                      type: "image_url",
                      image_url: {
                        url: params.image_url,
                      },
                    },
                    { type: "text", text: params.query },
                  ],
                },
              ],
            }),
          },
        );
        const data = await response.json();
        logger.log("vision action response:", { data: JSON.stringify(data) });
        return data;
      } catch (error: any) {
        console.error(error);
        return {
          error: "Error performing vision action",
          message: error.message,
        };
      }
    };

    return await wolfram();
  },
});
