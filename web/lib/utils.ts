import { Document } from "@/types/common";
import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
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
