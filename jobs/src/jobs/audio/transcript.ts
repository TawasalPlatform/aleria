import { chunks, db } from "@aleria/db";
import { summarizeContent } from "@aleria/jobs/src/jobs";
import { sendEvent } from "@aleria/jobs/src/lib/event";
import { getObjectByName } from "@aleria/jobs/src/minio";
import { client } from "@aleria/jobs/src/trigger";
import { invokeTrigger } from "@trigger.dev/sdk";
import z from "zod";

export interface Transcript {
  segments: Segment[];
  word_segments: WordSegment[];
}

export interface Segment {
  end: number;
  text: string;
  start: number;
  words: Word[];
  speaker: string;
}

export interface Word {
  end: number;
  word: string;
  score: number;
  start: number;
  speaker: string;
}

export interface WordSegment {
  end: number;
  word: string;
  score: number;
  start: number;
  speaker: string;
}

const sendForTranscription = async (buffer: Buffer, context?: string) => {
  const formData = new FormData();
  formData.append(
    "file",
    new Blob([buffer], { type: "application/octet-stream" }),
  );
  if (context) {
    formData.append("context", context);
  }

  try {
    return await fetch(`${process.env.TOOLS_API_URL!}/api/v1/audio/whisperx`, {
      method: "POST",
      body: formData,
    });
  } catch (err) {
    console.log("error sending file for transcript: ", err);
  }
};

export const transcriptAudioJob = client.defineJob({
  id: "transcript-file",
  name: "transcript audio file",
  version: "0.0.2",
  trigger: invokeTrigger({
    schema: z.object({
      filePath: z.string(),
      fileName: z.string(),
      chatId: z.string(),
      userId: z.string(),
      context: z.string(),
    }),
  }),
  run: async (payload, io) => {
    await io.logger.debug("payload", payload);

    const { filePath, fileName, chatId, userId } = payload;

    const buffer = await getObjectByName({
      bucket: "docs",
      objectName: filePath,
    });

    const transcript = (await io.runTask(
      `sending for transcript file ${fileName}`,
      async () => {
        const response = await sendForTranscription(buffer);
        const transcript = await response?.json();

        await io.logger.debug("file transcripted: ", transcript);

        return transcript;
      },
    )) as Transcript;

    await io.runTask(`insert chunks in db`, async () => {
      const audioChunks = transcript?.segments;
      audioChunks?.map(async (chunk) => {
        await db.insert(chunks).values({
          //@ts-expect-error idk
          content: `${chunk.speaker}: ${chunk.text}`,
          chatId,
          start: chunk?.start,
          end: chunk?.end,
        });
      });

      await sendEvent(
        {
          event: "audio_transcripted",
          chatId: chatId,
          payload: {
            fileName,
            userId,
          },
        },
        "chat",
      );
    });

    await io.runTask(`sending ${fileName} transcript for summary`, async () => {
      const content = transcript?.segments
        .map(({ text, speaker }) => `${speaker}: ${text}`)
        .join(" ");

      await summarizeContent.invokeAndWaitForCompletion(
        `summarize transcript of ${fileName}`,
        {
          transcript: content,
          userId,
          chatId,
        },
      );
    });
  },
});
