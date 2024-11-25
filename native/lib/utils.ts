import { clsx, type ClassValue } from "clsx";
import * as Clipboard from "expo-clipboard";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const copyToClipboard = async (text: string) => {
  try {
    await Clipboard.setStringAsync(text);
  } catch (error) {
    console.error("Failed to copy text: ", error);
  }
};

export function splitTextIntoChunks(text: string) {
  const maxChunkLength = 135;
  const minChunkLength = 50;
  const specialChars = [". ", "? ", "! ", "; ", ") ", ", "];
  const chunks = [];

  let currentChunk = "";
  let words = text.split(" ");

  for (let word of words) {
    if (currentChunk.length + word.length + 1 > maxChunkLength) {
      for (let char of specialChars) {
        if (currentChunk.includes(char)) {
          const splitIndex = currentChunk.lastIndexOf(char);
          if (splitIndex > minChunkLength) {
            chunks.push(currentChunk.substring(0, splitIndex + 1));
            currentChunk = currentChunk.substring(splitIndex + 1);
            break;
          }
        }
      }
      if (currentChunk.length > minChunkLength) {
        chunks.push(currentChunk);
        currentChunk = word;
      } else {
        currentChunk += " " + word;
      }
    } else {
      currentChunk += " " + word;
    }
  }

  if (currentChunk.length > 0) {
    chunks.push(currentChunk);
  }

  return chunks.map((chunk) => chunk.trim());
}
