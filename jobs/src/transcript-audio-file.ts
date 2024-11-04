import { db, getCalendarEvent, messages } from "@aleria/db";
import { sendEvent } from "@aleria/db/send-ws-event";
import { summarizeAudioTranscript } from "@aleria/jobs/src/jobs";
import { client } from "@aleria/jobs/src/trigger";
import { getObjectByName } from "@aleria/upload/src/minio";
import { invokeTrigger } from "@trigger.dev/sdk";
import { nanoid } from "nanoid";
import z from "zod";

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

const getTranscript = async (buffer: Buffer, context?: string) => {
  const formData = new FormData();
  formData.append(
    "file",
    new Blob([buffer], { type: "application/octet-stream" }),
  );
  if (context) {
    formData.append("context", context);
  }

  return await fetch(`${process.env.TOOLS_API_URL!}/api/v1/audio/whisperx`, {
    method: "POST",
    body: formData,
  });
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
      `transcript file ${fileName}`,
      async () => {
        const response = await getTranscript(buffer);
        const transcript = await response?.json();

        return transcript;
      },
      {
        retry: {
          limit: 3,
          minTimeoutInMs: 1 * 60 * 1000,
          maxTimeoutInMs: 5 * 60 * 1000,
        },
      },
    )) as Transcript;

    const messagesToDb = transcript.segments.map((segment) => ({
      id: nanoid(8),
      role: "audio_transcript",
      chatId,
      userId,
      content: JSON.stringify({
        speaker: segment.speaker,
        text: segment.text,
      }),
    }));

    await io.runTask(`insert messages to db`, async () => {
      return await db.insert(messages).values(messagesToDb);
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

    await io.runTask(`sending ${fileName} transcript for summary`, async () => {
      const content = transcript?.segments
        .map(({ text, speaker }) => `${speaker}: ${text}\n`)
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
