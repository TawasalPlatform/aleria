import { Document } from "@/types/common";
import { Message } from "ai";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function filterDocumentsByFileName(
  data: Document[],
  fileName: string,
): string[] {
  return data
    .filter(
      (item) =>
        item.object === "ingest.document" &&
        item.doc_metadata &&
        item.doc_metadata.file_name === fileName,
    )
    .map((item) => item.doc_id);
}

export function getLatestMessages(
  messages: Message[],
  count: number,
  sep: string,
) {
  return messages
    .filter((message) => message.role === "user")
    .slice(-count)
    .map((message) => message.content)
    .join(sep);
}

export type TreeNode = {
  isFile: boolean;
  path: string;
  children?: { [key: string]: TreeNode };
};

export function createTree(paths: string[]): TreeNode {
  const root: TreeNode = { isFile: false, path: "", children: {} };

  paths.forEach((path) => {
    const parts = path.split("/");
    let current = root;

    parts.forEach((part, index) => {
      const isFile = index === parts.length - 1;
      const accumulatedPath = parts.slice(0, index + 1).join("/");

      if (!current.children) {
        current.children = {};
      }

      if (!current.children[part]) {
        current.children[part] = {
          isFile,
          path: accumulatedPath,
          ...(isFile ? {} : { children: {} }),
        };
      }

      current = current.children[part];
    });
  });

  return root;
}

export const removeKeys = (obj: unknown, keys: string[]): unknown =>
  obj !== Object(obj)
    ? obj
    : Array.isArray(obj)
      ? obj.map((item) => removeKeys(item, keys))
      : Object.keys(obj as object)
          .filter((k) => !keys.includes(k))
          .reduce(
            (acc, x) =>
              Object.assign(acc, {
                [x]: removeKeys((obj as Record<string, unknown>)[x], keys),
              }),
            {},
          );
