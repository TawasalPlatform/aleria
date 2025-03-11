import {
  db,
  getCalendarEvent,
  getUserById,
  messages,
  nanoid,
  report,
} from "@aleria/db";
import { sendEvent } from "@aleria/db/send-ws-event";
import { client } from "@aleria/jobs/src/trigger";
import { getObjectByName, listObjects } from "@aleria/upload/src/minio";
import { invokeTrigger } from "@trigger.dev/sdk";
import { addMilliseconds } from "date-fns";
import { sortBy } from "lodash";
import z from "zod";
import { summarizeAudioTranscript } from "./summarize-audio-transcript";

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
      chatId: z.string(),
      userId: z.string(),
    }),
  }),
  onFailure: async (run) => {
    const { organization, project, job } = run;
    const { chatId, userId } = run.invocation.payload;
    const error = run.error.message;

    const user = await getUserById(userId);
    const event = await getCalendarEvent(chatId);

    const jobLink = `${process.env.NEXT_PUBLIC_TRIGGER_API_URL}/orgs/${organization.slug}/projects/${project.slug}/jobs/${job.id}/runs/${run.id}`;

    await report(
      `❓ transcript of event ${event.title} of user ${user?.email} failed \n error: \`${error}\`\n\n[job link](${jobLink})`,
    );
  },
  run: async (payload, io) => {
    const { chatId, userId } = payload;

    const event = await getCalendarEvent(chatId);
    const files = await listObjects("audiorecordings", chatId);

    const sortedFiles = sortBy(files, "name");
    const bufferPromises = sortedFiles.map(async (obj) => {
      const buffer = await getObjectByName({
        bucket: "audiorecordings",
        objectName: obj.name!,
      });
      return buffer;
    });

    const buffers = await Promise.all(bufferPromises);

    function concatenateBuffers(buffers: Buffer[]): Buffer {
      const totalLength = buffers.reduce(
        (acc, buffer) => acc + buffer.length,
        0,
      );
      const combinedBuffer = Buffer.alloc(totalLength);

      let offset = 0;
      for (const buffer of buffers) {
        buffer.copy(combinedBuffer, offset);
        offset += buffer.length;
      }

      return combinedBuffer;
    }

    const buffer = concatenateBuffers(buffers);

    const transcript = (await io.runTask(
      `transcript`,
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

    const messagesToDb = transcript.segments.map((segment, index) => ({
      id: nanoid(8),
      role: "audio_transcript",
      chatId,
      userId,
      content: JSON.stringify({
        speaker: segment.speaker,
        text: segment.text,
      }),
      timestamp: addMilliseconds(new Date(), index).toISOString(),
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

    await io.runTask(`sending transcript for summary`, async () => {
      const content = transcript?.segments
        .map(({ text, speaker }) => `${speaker}: ${text}\n`)
        .join(" ");

      await summarizeAudioTranscript.invokeAndWaitForCompletion(
        `summarize transcript`,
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
