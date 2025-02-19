import { type StrippedDoc } from "@aleria/db";
import { uploadableExts } from "@aleria/db/lib";
import { BlobReader, BlobWriter, ZipReader, type Entry } from "@zip.js/zip.js";
import flatten from "lodash/flatten";
import path from "path";

export interface DocNode {
  doc: StrippedDoc;
  children?: DocNode[];
}

export const buttonClassName =
  "line-clamp-1 group relative flex w-full cursor-pointer items-center gap-1.5 rounded-sm pl-1 py-1.5 text-left";

export function transformToHierarchy(docs: StrippedDoc[]): DocNode[] {
  const roots: DocNode[] = [];
  const processedPaths = new Set<string>();

  docs.sort((a, b) => {
    if (a.kind === b.kind && a.name && b.name) {
      if (a.filePath.length === b.filePath.length) {
        return a.name.localeCompare(b.name);
      }

      return a.filePath.localeCompare(b.filePath);
    }

    return a.kind === "folder" ? -1 : 1;
  });

  const parseChildren = (parentPath: string): DocNode[] => {
    const childrenNodes: DocNode[] = [];

    docs.forEach((doc) => {
      if (
        doc.filePath.startsWith(`${parentPath}/`) &&
        !processedPaths.has(doc.filePath)
      ) {
        processedPaths.add(doc.filePath);
        if (doc.kind === "folder") {
          const folderNode: DocNode = {
            doc,
            children: parseChildren(doc.filePath),
          };
          childrenNodes.push(folderNode);
        } else {
          const childNode: DocNode = {
            doc,
            children: [],
          };
          childrenNodes.push(childNode);
        }
      }
    });

    return childrenNodes;
  };

  docs.forEach((doc) => {
    if (!processedPaths.has(doc.filePath)) {
      processedPaths.add(doc.filePath);
      const rootNode: DocNode = {
        doc,
        children: doc.kind === "folder" ? parseChildren(doc.filePath) : [],
      };
      roots.push(rootNode);
    }
  });

  docs.forEach((doc) => {
    if (doc.kind === "url" && !processedPaths.has(doc.filePath)) {
      processedPaths.add(doc.filePath);
      const rootNode: DocNode = {
        doc,
        children: [],
      };
      roots.push(rootNode);
    }
  });
  return roots;
}

export function parseHierarchy(hierarchy: DocNode[]) {
  function parseNode(node: DocNode) {
    const { doc, children } = node;
    let result = `- id: ${doc.id} kind: ${doc.kind} name: \`${doc.name}\``;

    if (children && children.length > 0) {
      const childrenStrings = children.map(parseNode).join("\n");
      result += ` with children:\n${childrenStrings}`;
    }

    return result;
  }

  return hierarchy.map(parseNode).join("\n");
}

export async function entryToFile(entry: Entry): Promise<File> {
  const blob = await entry.getData!(new BlobWriter());

  return new File([blob], entry.filename, { type: blob.type });
}

export function getFileNameWithPrefix(fileName: string, prefix?: string) {
  if (prefix) {
    const splitted = prefix.split("/");
    const withoutZipName = splitted.slice(0, splitted.length - 1).join("/");

    return withoutZipName + "/" + fileName;
  }

  return fileName;
}

function filterOnlyAllowed({ filename }: { filename: string }) {
  const ext = path.parse(filename).ext.toLowerCase();

  return uploadableExts.includes(ext);
}

function filterSystemFiles({ filename }: { filename: string }) {
  return !filename.includes("__MACOSX") && !filename.includes(".DS_Store");
}

export function bytesToMb(bytes: number) {
  return Number((bytes / (1024 * 1024)).toFixed(2));
}

export async function unzip(
  file: File,
  prefix?: string,
  limit?: number,
): Promise<Entry[]> {
  let accumulatedSize = 0;

  async function unzipEntry(file: File, prefix?: string): Promise<Entry[]> {
    const reader = new ZipReader(new BlobReader(file));
    const entries = await reader.getEntries({ filenameEncoding: "utf8" });
    const cleaned = entries.filter(filterOnlyAllowed).filter(filterSystemFiles);

    const prefixed = cleaned.map((entry) => {
      return {
        ...entry,
        filename: getFileNameWithPrefix(entry.filename, prefix),
      };
    });

    const final = await Promise.all(
      prefixed.map(async (entry) => {
        if (limit && accumulatedSize >= limit) {
          return [];
        }
        if (entry.filename.endsWith(".zip")) {
          return unzipEntry(await entryToFile(entry), entry.filename);
        }
        accumulatedSize += bytesToMb(entry.uncompressedSize);
        return entry;
      }),
    );
    return flatten(final);
  }
  const final = await unzipEntry(file, prefix);

  return flatten(final);
}

export async function upload(
  files: File[],
  userId: string,
  basePath?: string | undefined | null,
  chatId?: string | undefined,
) {
  const formData = new FormData();

  formData.append("userId", userId);

  if (basePath) formData.append("basePath", basePath);
  if (chatId) formData.append("chatId", chatId);

  for (const file of files) {
    formData.append("files", file);
  }

  try {
    console.log(localStorage.getItem("baseIp"));

    const baseUrl = localStorage.getItem("baseIp")
      ? `http://${localStorage.getItem("baseIp")}:1111`
      : process.env.NEXT_PUBLIC_UPLOAD_URL;

    const response = await fetch(baseUrl!, {
      method: "POST",
      body: formData,
      headers: {
        Accept: "application/json",
      },
    });

    const json = await response.json();

    return json;
  } catch (err) {
    console.error(`uploading file: ${err}`);

    throw err;
  }
}

export function formatStorage(storage: number) {
  if (storage < 0) return `0 MB`;
  return storage > 500 ? `${(storage / 1024).toFixed(2)} GB` : `${storage} MB`;
}

export const transformTablesToNodes = (
  metadata: string | null,
): DocNode[] | undefined => {
  if (metadata) {
    const dataArr = JSON.parse(metadata);

    return dataArr?.map((column: any) => ({
      doc: {
        name: column?.column_name,
        kind: "column",
        summary: column?.data_type,
      },
      children: [],
    }));
  }
};
