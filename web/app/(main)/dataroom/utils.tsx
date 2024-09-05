import { type StrippedDoc } from "@aleria/db";
import { BlobReader, BlobWriter, ZipReader, type Entry } from "@zip.js/zip.js";
import flatten from "lodash/flatten";
import path from "path";

export interface DocNode {
  doc: StrippedDoc;
  children?: DocNode[];
}

export function transformToHierarchyByParent(docs: StrippedDoc[]): DocNode[] {
  const map: { [key: string]: DocNode } = {};
  const roots: DocNode[] = [];

  docs.forEach((doc) => {
    const node: DocNode = { doc: { ...doc }, children: [] };
    map[doc.id] = node;
  });

  docs.forEach((doc) => {
    if (doc.parentDocId) {
      const parentNode = map[doc.parentDocId];
      if (parentNode) {
        parentNode.children?.push(map[doc.id]);
      }
    } else {
      roots.push(map[doc.id]);
    }
  });

  return roots;
}

export function transformToHierarchy(docs: StrippedDoc[]): DocNode[] {
  const roots: DocNode[] = [];
  const processedPaths = new Set<string>();

  docs.sort((a, b) => {
    if (a.kind === b.kind) {
      return a.filePath.length - b.filePath.length;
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
    let result = `- ${doc.kind} ${doc.name}`;

    if (children && children.length > 0) {
      const childrenStrings = children.map(parseNode).join("\n");
      result += ` with children:\n${childrenStrings}`;
    }

    return result;
  }

  return hierarchy.map(parseNode).join("\n");
}

export const allowedFiles = [
  ".zip",
  ".xlsx",
  ".xls",
  // ".csv",
  // ".sql",
  ".ppt",
  ".pptx",
  ".ppsx",
  ".docx",
  ".doc",
  ".pdf",
  ".txt",
  ".json",
  ".xml",
  ".html",
  ".msg",
];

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

  return allowedFiles.includes(ext);
}

function filterSystemFiles({ filename }: { filename: string }) {
  return !filename.includes("__MACOSX") && !filename.includes(".DS_Store");
}

export async function unzip(file: File, prefix?: string): Promise<Entry[]> {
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
      if (entry.filename.endsWith(".zip")) {
        return unzip(await entryToFile(entry), entry.filename);
      }

      return entry;
    }),
  );

  return flatten(final);
}

export async function upload(
  files: File[],
  userId: string,
  defaultPath?: string | undefined | null,
  chatId?: string | undefined,
) {
  const formData = new FormData();

  formData.append("userId", userId);
  if (defaultPath) {
    formData.append("defaultPath", defaultPath);
  }

  if (chatId) {
    formData.append("chatId", chatId);
  }

  for (const file of files) {
    formData.append("files", file);
  }

  try {
    console.log(localStorage.getItem("baseIp"));

    const baseUrl = localStorage.getItem("baseIp")
      ? `http://${localStorage.getItem("baseIp")}:4444`
      : process.env.NEXT_PUBLIC_JOBS_API_URL;

    const response = await fetch(`${baseUrl}/ingest`, {
      method: "POST",
      body: formData,
      headers: {
        Accept: "application/json",
      },
    });

    const json = await response.json();

    console.log(json);

    return json;
  } catch (err) {
    console.error(`uploading file: ${err}`);

    throw err;
  }
}
