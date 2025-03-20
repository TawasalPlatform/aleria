import { report } from "@aleria/db";
// import { ocrPdfPage } from "@aleria/jobs/src/ocr-pdf-page";
import { getParserByExt } from "@aleria/jobs/src/parsers";
import { client } from "@aleria/jobs/src/trigger";
import { getObjectByName } from "@aleria/upload/src/minio";
import { invokeTrigger } from "@trigger.dev/sdk";
import z from "zod";

export const parseFile = client.defineJob({
  id: "parse-file",
  name: "parse file",
  version: "4.0.0",
  trigger: invokeTrigger({
    schema: z.object({
      filePath: z.string(),
      fileName: z.string(),
      id: z.string(),
      ext: z.string(),
    }),
  }),
  onFailure: async (run) => {
    const { organization, project, job } = run;
    const { fileName } = run.invocation.payload;
    const error = run.error.message;

    const jobLink = `${process.env.NEXT_PUBLIC_TRIGGER_API_URL}/orgs/${organization.slug}/projects/${project.slug}/jobs/${job.id}/runs/${run.id}`;

    await report(
      `❓ file ${fileName} parsing failed \n error: \`${error}\`\n\n[job link](${jobLink})`,
    );
  },
  run: async (payload, io) => {
    const { filePath, id, ext, fileName } = payload;

    await io.logger.debug("getting file from minio: ", { filePath });

    const file = await getObjectByName({
      bucket: "docs",
      objectName: filePath,
    });

    let parsedData = await io.runTask("parse data by ext", async () => {
      return await getParserByExt(ext, file);
    });

    await io.logger.debug(`parsed data by pages: `, parsedData);

    // todo move this to pdf parser
    // if (!process.env.NEXT_PUBLIC_FEATURE_NO_VL) {
    //   if (ext === ".pdf") {
    //     await Promise.all(
    //       Object.keys(parsedData).map(async (pageNumber) => {
    //         if (parsedData[pageNumber].replace("\n", "").length < 120) {
    //           const ocr = await ocrPdfPage.invokeAndWaitForCompletion(
    //             `ocr content of file ${id} page ${pageNumber}`,
    //             { filePath, fileName, pageNumber },
    //           );

    //           if (!ocr.ok) {
    //             return (parsedData[pageNumber] = " ");
    //           }

    //           parsedData[pageNumber] = ocr.output;
    //         }
    //       }),
    //     );
    //   }
    // }

    return parsedData;
  },
});
