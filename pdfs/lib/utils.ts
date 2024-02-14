import { Document } from "@/types/common";
import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import { Message } from "ai";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export async function fetchUrl (url: string) {
  try {
    return await fetch(url)
  }
  catch (err) {
    throw err;
  }
}

export function filterDocumentsByFileName(data: Document[], fileName: string): string[] {
  return data
    .filter(
      (item) =>
        item.object === "ingest.document" &&
        item.doc_metadata &&
        item.doc_metadata.file_name === fileName
    )
    .map((item) => item.doc_id);
}


export function getLatestMessages (messages: Message[], count: number, sep: string) {
  return messages
  .filter((message) => message.role === "user")
  .slice(-count)
  .map((message) => message.content)
  .join(sep);
}