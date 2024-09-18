import { Readable } from "stream";

export type Document = {
  object: unknown;
  doc_id: string;
  doc_metadata: {
    file_name: string;
    [key: string]: unknown;
  };
};

export function safeParseJson(jsonString: string) {
  try {
    return JSON.parse(jsonString);
  } catch (error) {
    console.error("Error while parsing JSON:", error);
    return null; // or return an empty object: {}
  }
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

export const removeKeys = (obj: any, keys: string[]): any =>
  obj !== Object(obj)
    ? obj
    : Array.isArray(obj)
      ? obj.map((item) => removeKeys(item, keys))
      : Object.keys(obj)
          .filter((k) => !keys.includes(k))
          .reduce(
            (acc, x) => Object.assign(acc, { [x]: removeKeys(obj[x], keys) }),
            {},
          );

export function bufferToStream(buffer: Buffer) {
  let offset = 0;

  const stream = new Readable({
    read(size) {
      if (offset >= buffer.length) {
        this.push(null); // Indicates end of stream
        return;
      }

      const chunkSize = Math.min(size, buffer.length - offset);
      const chunk = buffer.subarray(offset, offset + chunkSize);
      this.push(chunk);
      offset += chunkSize;
    },
  });

  return stream;
}
