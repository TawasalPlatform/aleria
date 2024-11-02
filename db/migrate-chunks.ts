import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { chats, chunks, db, docs, docsToChats, events } from ".";

export function formatSeconds(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  // Pad the minutes and seconds with leading zeros
  const paddedMinutes = String(minutes).padStart(2, "0");
  const paddedSeconds = String(remainingSeconds).padStart(2, "0");

  if (hours > 0) {
    // Pad the hours with leading zeros and include in the formatted string
    const paddedHours = String(hours).padStart(2, "0");
    return `${paddedHours}:${paddedMinutes}:${paddedSeconds}`;
  } else {
    // Only include minutes and seconds
    return `${paddedMinutes}:${paddedSeconds}`;
  }
}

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
  content: string;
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

export function combineSegments(segments: Segment[]): CombinedSegment[] {
  // First, sort the segments by their start time
  segments.sort((a, b) => a.start - b.start);

  const combinedSegments: CombinedSegment[] = [];
  let currentChunk: CombinedSegment | null = null;

  segments.forEach((segment) => {
    const splittedContent = segment.content.split(":");
    if (!currentChunk) {
      // Start a new chunk
      currentChunk = {
        id: nanoid(),
        start: segment.start,
        end: segment.end,
        text: splittedContent[1],
        speaker: splittedContent[0],
        segments: [
          {
            start: segment.start,
            end: segment.end,
            text: splittedContent[1],
            speaker: splittedContent[0],
            content: "",
            words: [],
          },
        ],
      };
    } else if ((currentChunk.text + segment.content).length <= 512) {
      // Extend the current chunk if the speaker is the same and the text length does not exceed 512 characters
      currentChunk.end = segment.end;
      currentChunk.text += " " + splittedContent[0] + ": " + splittedContent[1];
      currentChunk.segments.push({
        start: segment.start,
        end: segment.end,
        text: splittedContent[1],
        speaker: splittedContent[0],
        content: "",
        words: [],
      });
    } else {
      // Finish the current chunk and start a new one
      combinedSegments.push(currentChunk);
      currentChunk = {
        id: nanoid(),
        start: segment.start,
        end: segment.end,
        text: splittedContent[1],
        speaker: splittedContent[0],
        segments: [
          {
            start: segment.start,
            end: segment.end,
            text: splittedContent[1],
            speaker: splittedContent[0],
            content: "",
            words: [],
          },
        ],
      };
    }
  });

  // Add the last chunk if it exists
  if (currentChunk) {
    combinedSegments.push(currentChunk);
  }

  return combinedSegments;
}

async function migrateChunks() {
  const meetings = await db.query.chats.findMany({
    where: eq(chats.kind, "meeting"),
  });

  meetings.forEach(async (meeting) => {
    const meetingChunks = await db.query.chunks.findMany({
      where: eq(chunks.chatId, meeting.id),
    });
    const event = await db.query.events.findFirst({
      where: eq(events.id, meeting.id),
    });
    console.log(`migrating chunks for event ${event?.title}`);
    const combinedChunks = combineSegments(
      meetingChunks as unknown as Segment[],
    );
    combinedChunks.sort((a, b) => a.start - b.start);

    combinedChunks?.map(async (chunk) => {
      await db.insert(docs).values({
        id: chunk.id,
        name: `> ${formatSeconds(chunk?.start)}..${formatSeconds(chunk?.end)} of meeting ${event?.title}`,
        kind: "chunk",
        filePath: `meeting ${event?.title}/chunk ${chunk.id}`,
        userId: meeting.userId,
        rawData: JSON.stringify({ segments: chunk.segments }),
      });

      await db.insert(docsToChats).values({
        chatId: meeting.id,
        docId: chunk.id,
      });
    });
    console.log(`migrated chunks for event ${event?.title}`);
  });
}

migrateChunks().catch((error) => {
  console.error("Migration failed:", error);
  process.exit(1);
});
