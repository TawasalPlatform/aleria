import { getDefinition } from "./getExample";

const useapiToken = process.env.USEAPI_TOKEN;
const headers = { Authorization: `Bearer ${useapiToken}` };

const inProgress = ["created", "started", "progress"];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function generateImageFromPrompt(
  prompt: string,
): Promise<{ imageURL?: string; error?: string }> {
  async function checkJobStatus(jobid: string): Promise<{
    imageURL?: string;
    error?: string;
    status?: string;
    content?: unknown;
    success: boolean;
  }> {
    const apiUrl = `https://api.useapi.net/v2/jobs/?jobid=${jobid}`;

    try {
      const res = await fetch(apiUrl, { headers });

      if (res.ok) {
        const json = await res.json();
        const { status } = json;

        if (status === "completed") {
          const { attachments = [] } = json;
          const imageURL = attachments[0]?.url;

          return { imageURL: imageURL || "URL not found", success: true };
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
    const apiUrl = "https://api.useapi.net/v2/jobs/imagine";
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
        error: `Failed to start image generation task. Response: ${text}`,
      };
    }
  } catch (e) {
    return { error: String(e) };
  }
}

export async function action(args: any) {
  const { prompt } = args;

  return generateImageFromPrompt(prompt);
}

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
