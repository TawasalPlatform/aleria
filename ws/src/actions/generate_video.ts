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

export const generate_video = createAction<Params, Result>({
  name: "generate_video",
  prompt: `Video generation. Don't use if not explicitly asked`,

  schema: { prompt: "prompt" },

  action: async function (payload) {
    const { userId, params } = payload;
    const logger = ulogger({ id: userId });

    async function generateVideoFromPrompt(prompt: string): Promise<{
      videoURL?: string;
      error?: string;
      status?: string;
      success?: boolean;
      instructions?: string;
    }> {
      async function checkJobStatus(jobid: string) {
        const apiUrl = `https://api.useapi.net/v1/pika/jobs/?jobid=${jobid}`;

        try {
          const res = await fetch(apiUrl, { headers });

          if (res.ok) {
            const json = await res.json();
            const { status } = json;

            if (status === "completed") {
              const { attachments = [] } = json;
              const videoURL = attachments[0]?.url;

              return {
                videoURL: videoURL || "URL not found",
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
                error: "Unknown status or error occurred",
                instructions:
                  "write a brief error message for the user, without exposing technical details",
              };
            }
          } else {
            logger.debug(
              `Failed to check job status, HTTP status: ${res.status}`,
            );
            return {
              success: false,
              error: `Failed to check job status, HTTP status: ${res.status}`,
              instructions: "try again",
            };
          }
        } catch (err: any) {
          logger.debug(`Failed to check job status: ${err}`);
          return {
            success: false,
            error: `Error checking job status: ${err}`,
            instructions:
              "write a brief error message for the user, without exposing technical details",
          };
        }
      }

      try {
        const apiUrl = "https://api.useapi.net/v1/pika/create";
        const data = new URLSearchParams({ prompt: prompt });

        const res = await fetch(apiUrl, {
          method: "POST",
          body: data,
          headers,
        });

        if (res.ok) {
          const { jobid } = await res.json();

          logger.debug(`Job ID: ${jobid}`);

          if (!jobid) {
            logger.debug("No job ID received");
            return {
              error: "No job ID received",
              instructions:
                "if no jobId is received, try to retry the request or provide a fallback solution, DO NOT EXPOSE technical details",
            };
          }

          return checkJobStatus(jobid);
        } else {
          const text = await res.text();

          logger.debug("Failed to start video generation task. Response: ", {
            text,
          });

          return {
            error: `Failed to start video generation task. Response: ${JSON.stringify(
              text,
            )}`,
            instructions: "try again",
          };
        }
      } catch (err: any) {
        logger.debug(`Error occurred generating video: ${err}`);
        return {
          error: `Error occurred generating video: ${err}`,
          instructions:
            "write a helpful message to the user suggesting a possible solution when video generation fails",
        };
      }
    }

    const { videoURL, success, error, instructions } =
      await generateVideoFromPrompt(params.prompt);

    logger.debug("Video generation result: ", { videoURL, error });

    if (!success || !videoURL) {
      return {
        error: error || "Failed to generate video",
        instructions: instructions || "try a different prompt",
      };
    } else {
      return {
        result: videoURL,
      };
    }
  },
});
