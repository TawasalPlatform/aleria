import { db, docs, docsToChats, getCalendarEvent } from "@aleria/db";
import { sendEvent } from "@aleria/db/send-ws-event";
import { summarizeAudioTranscript } from "@aleria/jobs/src/jobs";
import { client } from "@aleria/jobs/src/trigger";
import { getObjectByName } from "@aleria/upload/src/minio";
import { invokeTrigger } from "@trigger.dev/sdk";
import { chunk } from "lodash";
import z from "zod";
import { createDocsEmbeddings } from "./create-docs-embeddings";
import { combineSegments, formatSeconds } from "./utils";

export interface CombinedSegment {
  id: string;
  start: number;
  end: number;
  text: string;
  speaker: string;
  segments: Segment[];
}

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

export const transcriptAudio = client.defineJob({
  id: "transcript-audio-file",
  name: "transcript audio file",
  version: "4.0.0",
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

    const event = await getCalendarEvent(chatId);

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

    const combinedChunks = combineSegments(transcript?.segments);

    await io.runTask(`insert chunks in db`, async () => {
      combinedChunks.sort((a, b) => a.start - b.start);

      combinedChunks?.map(async (chunk) => {
        await db.insert(docs).values({
          id: chunk.id,
          name: `> ${formatSeconds(chunk?.start)}..${formatSeconds(chunk?.end)} of meeting ${event?.title}`,
          kind: "chunk",
          filePath: `${filePath}/chunk ${chunk.id}`,
          userId,
          rawData: JSON.stringify({ segments: chunk.segments }),
        });

        await db.insert(docsToChats).values({
          chatId: event.id,
          docId: chunk.id,
        });
      });

      await sendEvent(
        {
          event: "audio_transcripted",
          payload: {
            chatId,
          },
        },
        "chat",
      );
    });

    const embeddingBatch = chunk(
      combinedChunks?.map((chunk) => ({
        id: chunk.id,
        content: `${chunk.speaker}: ${chunk.text}`,
      })),
      100,
    ).map((batch) => ({
      payload: batch,
    }));

    const triggerBatch = chunk(embeddingBatch, 25); // triggerdev's limitations

    await io.runTask(`generate embedding`, async () => {
      await Promise.all(
        triggerBatch.map(async (batch, index) => {
          await createDocsEmbeddings.batchInvokeAndWaitForCompletion(
            `batch #${index} of chunks ${event?.title} create embedding`,
            batch,
          );
        }),
      );
    });

    await io.runTask(`sending ${fileName} transcript for summary`, async () => {
      const content = transcript?.segments
        .map(({ text, speaker }) => `${speaker}: ${text}`)
        .join(" ");

      await summarizeAudioTranscript.invokeAndWaitForCompletion(
        `summarize transcript of ${fileName}`,
        {
          transcript: content,
          userId,
          chatId,
          id: event.id,
          title: event?.title,
        },
      );
    });
  },
});
