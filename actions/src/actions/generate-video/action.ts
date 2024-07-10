import { actionsLogger } from "@/src/logger";
import { sendEvent } from "@aleria/jobs/src/lib/event";

const useapiToken = process.env.USEAPI_TOKEN;
const headers = { Authorization: `Bearer ${useapiToken}` };

const inProgress = ["created", "started", "progress"];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Payload = {
  userId: string;
  actionMessageId: string;
  model: string;
  name: string;
  params: {
    prompt: string;
  };
  requestId: string;
  agentId?: string | null;
};

export async function generateVideo(payload: Payload) {
  const { agentId, userId, actionMessageId, model, name, params, requestId } =
    payload;
  const logger = actionsLogger({ id: userId });

  async function generateVideoFromPrompt(
    prompt: string,
  ): Promise<{ videoURL?: string; error?: string }> {
    async function checkJobStatus(jobid: string): Promise<{
      videoURL?: string;
      error?: string;
      status?: string;
      content?: unknown;
      success: boolean;
    }> {
      const apiUrl = `https://api.useapi.net/v1/pika/jobs/?jobid=${jobid}`;

      try {
        const res = await fetch(apiUrl, { headers });

        if (res.ok) {
          const json = await res.json();
          const { status } = json;

          if (status === "completed") {
            const { attachments = [] } = json;
            const videoURL = attachments[0]?.url;

            return { videoURL: videoURL || "URL not found", success: true };
          } else if (inProgress.includes(status)) {
            await sleep(1000);

            return checkJobStatus(jobid);
          } else {
            logger.debug("Unknown status or error occurred");
            return {
              success: false,
              error: "Unknown status or error occurred",
            };
          }
        } else {
          logger.debug(
            `Failed to check job status, HTTP status: ${res.status}`,
          );
          return {
            success: false,
            error: `Failed to check job status, HTTP status: ${res.status}`,
          };
        }
      } catch (e) {
        logger.debug(`failed to check job status: ${e}`);
        return { success: false, error: `error checking job status: ${e}` };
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

        if (!jobid) {
          logger.debug("no jobId received");
          return { error: `no jobId received` };
        }

        return checkJobStatus(jobid);
      } else {
        const text = await res.text();

        logger.debug("Failed to start video generation task. Response: ", {
          text,
        });

        return {
          error: `Failed to start video generation task. Response: ${JSON.stringify(text)}`,
        };
      }
    } catch (e) {
      logger.debug(`error occurred generating video: ${e}`);
      return { error: `error occurred generating video: ${e}` };
    }
  }

  const { videoURL, error } = await generateVideoFromPrompt(params.prompt);

  logger.debug("video generation result: ", { videoURL, error });

  await sendEvent(
    {
      event: "action_fulfilled",
      user_id: userId,
      payload: {
        agentId,
        result: { videoURL, error },
        model,
        name,
        actionMessageId,
        params,
        requestId,
        user_id: userId,
      },
    },
    "user",
  );
  return { videoURL, error };
}
