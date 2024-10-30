import { nanoid } from "nanoid";
import { CombinedSegment, Segment } from "./transcript-audio-file";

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

export function combineSegments(segments: Segment[]): CombinedSegment[] {
  // First, sort the segments by their start time
  segments.sort((a, b) => a.start - b.start);

  const combinedSegments: CombinedSegment[] = [];
  let currentChunk: CombinedSegment | null = null;

  segments.forEach((segment) => {
    if (!currentChunk) {
      // Start a new chunk
      currentChunk = {
        id: nanoid(),
        start: segment.start,
        end: segment.end,
        text: segment.text,
        speaker: segment.speaker,
        segments: [segment],
      };
    } else if ((currentChunk.text + segment.text).length <= 512) {
      // Extend the current chunk if the speaker is the same and the text length does not exceed 512 characters
      currentChunk.end = segment.end;
      currentChunk.text += " " + segment.speaker + ": " + segment.text;
      currentChunk.segments.push(segment);
    } else {
      // Finish the current chunk and start a new one
      combinedSegments.push(currentChunk);
      currentChunk = {
        id: nanoid(),
        start: segment.start,
        end: segment.end,
        text: segment.text,
        speaker: segment.speaker,
        segments: [segment],
      };
    }
  });

  // Add the last chunk if it exists
  if (currentChunk) {
    combinedSegments.push(currentChunk);
  }

  return combinedSegments;
}
