import { report } from "@aleria/db";
import { getIdOfImageOfPdfPage } from "@aleria/jobs/src/parsers/ocr";
import { client } from "@aleria/jobs/src/trigger";
import { getObjectByName } from "@aleria/upload/src/minio";
import { invokeTrigger } from "@trigger.dev/sdk";
import workerpool from "workerpool";
import z from "zod";

const pool = workerpool.pool({
  workerType: "thread",
  minWorkers: "max",
});

export async function getOcrByVL(imageId: string) {
  const systemPrompt =
    "You need to retrieve FULL DATA, ALL THE TEXT from provided image, do not respond with anything except from data from the provided page. preserve formatting especially for tables, use plain markdown in output";

  const response = await fetch(
    "https://api.vl.aleria.com/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "aleria_vision",
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: [
              {
                type: "image_url",
                image_url: {
                  url: `${process.env.NEXT_PUBLIC_JOBS_API_URL}/images/${imageId}`,
                },
              },
              {
                type: "text",
                text: systemPrompt,
              },
            ],
          },
        ],
      }),
    },
  );
  const data = await response.json();

  return data;
}

export const ocrPdfPage = client.defineJob({
  id: "ocr-pdf-page",
  name: "ocr pdf page",
  version: "4.0.0",
  concurrencyLimit: 50,
  trigger: invokeTrigger({
    schema: z.object({
      filePath: z.string(),
      pageNumber: z.string(),
      fileName: z.string(),
    }),
  }),
  onFailure: async (run) => {
    const { organization, project, job } = run;
    const { fileName } = run.invocation.payload;
    const jobLink = `${process.env.NEXT_PUBLIC_TRIGGER_API_URL}/orgs/${organization.slug}/projects/${project.slug}/jobs/${job.id}/runs/${run.id}`;

    await report(
      `❓ error using ocr on \`${fileName}\` after 10 retries \n\n[job link](${jobLink})`,
    );

    return "";
  },
  run: async (payload, io) => {
    const { filePath, pageNumber, fileName } = payload;

    const file = await getObjectByName({
      bucket: "docs",
      objectName: filePath,
    });

    const imageId = await io.runTask(
      `get image id`,
      async () =>
        await getIdOfImageOfPdfPage(file, fileName, Number(pageNumber)),
      {
        retry: {
          limit: 3,
          minTimeoutInMs: 1 * 60 * 1000,
          maxTimeoutInMs: 5 * 60 * 1000,
        },
      },
    );

    if (imageId) {
      return await io.runTask(
        `get pdf ocr page`,
        async () => {
          const data = await pool.exec(getOcrByVL, [imageId]);
          await io.logger.debug("vl response: ", { data });
          return data?.choices[0]?.message?.content;
        },
        {
          retry: {
            limit: 10,
            minTimeoutInMs: 1 * 60 * 1000,
            maxTimeoutInMs: 5 * 60 * 1000,
          },
        },
      );
    }
  },
});
