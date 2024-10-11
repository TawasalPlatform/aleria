import { client } from "@aleria/jobs/src/trigger";
import { invokeTrigger } from "@trigger.dev/sdk";
import workerpool from "workerpool";
import z from "zod";
import { getObjectByName } from "../../minio";
import { parseScan } from "./parsers/scan";

const pool = workerpool.pool({
  workerType: "thread",
  minWorkers: "max",
});

export async function scanPageWorker(image_url: string) {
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
                    url: `${process.env.NEXT_PUBLIC_JOBS_API_URL}/images/${image_url}`,
                  },
                },
                {
                  type: "text",
                  text: "You need to retrieve FULL DATA, ALL THE TEXT from provided image, do not respond with anything except from data from the provided page. preserve formatting especially for tables, use markdown",
                },
              ],
            },
          ],
        }),
      },
    );
    const data = await response.json();
    const answer = data.choices[0].message.content;

    return answer;
  } catch (err) {
    console.log("error scanning page: ", err);
  }
}

export const scanFileJob = client.defineJob({
  id: "scan-file",
  name: "scan file",
  version: "0.1.0",
  trigger: invokeTrigger({
    schema: z.object({
      filePath: z.string(),
    }),
  }),
  run: async (payload, io) => {
    const { filePath } = payload;

    try {
      const file = await getObjectByName({
        bucket: "docs",
        objectName: filePath,
      });

      const image_urls = await parseScan(file);
      const data = await io.runTask(`scan content of pages`, async () => {
        return await Promise.all(
          image_urls.map(async (image_url, index) => {
            const pageContent = await pool.exec(scanPageWorker, [image_url]);
            console.log(pool.stats());
            return pageContent;
          }),
        );
      });

      return data;
    } catch (error: any) {
      console.error(error);
      return {
        error: "Error performing vision action",
        message: error.message,
      };
    }
  },
});
