import { summarizeContent } from "@/src/jobs";
import { getObjectByName } from "@/src/minio";
import { client } from "@/trigger";
import { invokeTrigger } from "@trigger.dev/sdk";
import z from "zod";

const sendForTranscription = async (buffer: Buffer) => {
  try {
    return await fetch(
      `https://api-david.aleria.cloud/listen_api_v1_audio_listen_post`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: buffer,
      },
    );
  } catch (err) {
    console.log("error sending file for transcript: ", err);
  }
};

export const transcriptAudioJob = client.defineJob({
  id: "transcript-file",
  name: "transcript audio file",
  version: "0.0.1",
  trigger: invokeTrigger({
    schema: z.object({
      filePath: z.string(),
      fileName: z.string(),
      agentId: z.string(),
    }),
  }),
  run: async (payload, io) => {
    await io.logger.debug("payload", payload);

    const { filePath, fileName, agentId } = payload;

    const buffer = await getObjectByName({
      bucket: "docs",
      objectName: filePath,
    });

    const transcript = await io.runTask(
      `sending for transcript file ${fileName}`,
      async () => {
        const response = await sendForTranscription(buffer);
        const transcript = await response?.json();

        await io.logger.debug("file transcripted: ", transcript);

        return transcript;
      },
    );

    await io.runTask(`sending ${fileName} transcript for summary`, async () => {
      await summarizeContent.invokeAndWaitForCompletion(
        `summarize transcript of ${fileName}`,
        {
          transcript,
          agentId,
        },
      );
    });
  },
});
