import { getDefinition } from "./getExample";

const useapiToken = process.env.USEAPI_TOKEN;
const headers = { Authorization: `Bearer ${useapiToken}` };

const inProgress = ["created", "started", "progress"];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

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
          return { error: "Unknown status or error occurred", success: false };
        }
      } else {
        return {
          error: `Failed to check job status, HTTP status: ${res.status}`,
          success: false,
        };
      }
    } catch (e) {
      console.error(e);
      return { error: String(e), success: false };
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

      if (!jobid) return { error: "No job ID received" };

      return checkJobStatus(jobid);
    } else {
      const text = await res.text();

      return {
        error: `Failed to start video generation task. Response: ${text}`,
      };
    }
  } catch (e) {
    return { error: String(e) };
  }
}

export async function action(args: any) {
  const { prompt } = args;

  return generateVideoFromPrompt(prompt);
}

const schema = {
  function_name: "generate_video",
  params: {
    prompt: "prompt",
  },
};

export const prompt = getDefinition("Video generation", schema);
