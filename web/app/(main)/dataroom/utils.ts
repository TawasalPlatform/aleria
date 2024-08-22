import { BlobReader, BlobWriter, ZipReader, type Entry } from "@zip.js/zip.js";
import flatten from "lodash/flatten";
import path from "path";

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
