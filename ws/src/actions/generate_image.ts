import { createAction } from "@aleria/ws/src/actions/utils/create";
import { ulogger } from "@aleria/ws/src/actions/utils/logger";

type Params = {
  prompt: string;
};

type Result = string;

const useapiToken = process.env.USEAPI_TOKEN;
const headers = { Authorization: `Bearer ${useapiToken}` };

const inProgress = ["created", "started", "progress"];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const generate_image = createAction<Params, Result>({
  name: "generate_image",
  prompt: `Image generation. Don't use if not explicitly asked`,

  schema: { prompt: "prompt" },

  action: async function (payload) {
    const { userId, params } = payload;
    const logger = ulogger({ id: userId });

    async function generateImageFromPrompt(prompt: string): Promise<{
      imageURL?: string;
      error?: string;
      status?: string;
      success?: boolean;
      instructions?: string;
    }> {
      async function checkJobStatus(jobid: string) {
        const apiUrl = `https://api.useapi.net/v2/jobs/?jobid=${jobid}`;

        try {
          const res = await fetch(apiUrl, { headers });

          if (res.ok) {
            const json = await res.json();
            const { status } = json;

            if (status === "completed") {
              const { attachments = [] } = json;
              const imageURL = attachments[0]?.url;

              return {
                imageURL: imageURL || "URL not found",
                success: true,
                instructions: "",
              };
            } else if (inProgress.includes(status)) {
              await sleep(1000);

              return checkJobStatus(jobid);
            } else {
              logger.debug("Unknown status or error occurred");
              return {
                success: false,
                error: "unknown status or error occurred",
                instructions: "",
              };
            }
          } else {
            logger.debug(
              `failed to check job status, HTTP status: ${res.status}`,
            );
            return {
              success: false,
              error: `failed to check job status, HTTP status: ${res.status}`,
              instructions: "",
            };
          }
        } catch (err: any) {
          logger.debug(`error checking job status: ${err}`);
          return {
            success: false,
            error: `error checking job status: ${err}`,
            instructions: "",
          };
        }
      }

      try {
        const apiUrl = "https://api.useapi.net/v2/jobs/imagine";
        const data = new URLSearchParams({ prompt: prompt });

        const res = await fetch(apiUrl, {
          method: "POST",
          body: data,
          headers,
        });

        if (res.ok) {
          const { jobid } = await res.json();

          logger.debug(`jobId: ${jobid}`);

          if (!jobid) {
            logger.debug("no jobId received");
            return {
              error: "no jobId received",
              instructions:
                "if no jobId is received, try to retry the request or provide a fallback solution, DO NOT EXPOSE technical details",
            };
          }

          return checkJobStatus(jobid);
        } else {
          const text = await res.text();

          logger.debug("failed to start image generation task. response: ", {
            text,
          });

          return {
            error: `failed to start image generation task. response: ${JSON.stringify(text)}`,
            instructions: "try again",
          };
        }
      } catch (err: any) {
        logger.debug(`error occurred generating image: ${err}`);

        return {
          error: `error occurred generating image: ${err}`,
          instructions:
            "write a helpful message to the user suggesting a possible solution when image generation fails",
        };
      }
    }

    const { imageURL, error, instructions } = await generateImageFromPrompt(
      params.prompt,
    );

    logger.debug("image generation result:", { imageURL, error });

    if (!error && imageURL) {
      return {
        result: imageURL,
      };
    } else {
      return {
        error,
        instructions:
          instructions ||
          "write a brief message about error, DO NOT EXPOSE technical details",
      } as { error: string; instructions: string };
    }
  },
});
