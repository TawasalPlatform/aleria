"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import logger from "@/lib/logger";
import { cn } from "@/lib/utils";
import { BlobReader, BlobWriter, ZipReader, type Entry } from "@zip.js/zip.js";
import flatten from "lodash/flatten";
import { Loader2, UploadIcon } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import path from "path";
import { ChangeEvent, LegacyRef, useRef, useState } from "react";

async function entryToFile(entry: Entry): Promise<File> {
  const blob = await entry.getData!(new BlobWriter());

  return new File([blob], entry.filename, { type: blob.type });
}

function getFileNameWithPrefix(fileName: string, prefix?: string) {
  if (prefix) {
    const splitted = prefix.split("/");
    const withoutZipName = splitted.slice(0, splitted.length - 1).join("/");

    return withoutZipName + "/" + fileName;
  }

  return fileName;
}

async function unzip(file: File, prefix?: string): Promise<Entry[]> {
  const reader = new ZipReader(new BlobReader(file));
  const entries = await reader.getEntries({ filenameEncoding: "utf8" });
  const onlyAllowedNoSystem = entries
    .filter(({ filename }) => {
      const ext = path.parse(filename).ext.toLowerCase();

      return allowedFiles.includes(ext);
    })
    .filter(
      ({ filename }) =>
        !filename.includes("__MACOSX") && !filename.includes(".DS_Store"),
    );

  const prefixed = onlyAllowedNoSystem.map((entry) => {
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

async function upload(file: File, userId: string) {
  const formData = new FormData();

  formData.append("files", file);
  formData.append("userId", userId);

  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_JOBS_API_URL}/ingest`,
      {
        method: "POST",
        body: formData,
        headers: {
          Accept: "application/json",
        },
      },
    );

    const json = await response.json();

    console.log(json);

    return json;
  } catch (err) {
    console.error(`uploading file: ${err}`);

    throw err;
  }
}

export function Upload({ withTitle }: { withTitle?: boolean }) {
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>();

  const { data } = useSession();
  const userId = data?.user.id;

  const handleDatasetFileChange = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    setIsLoading(true);

    try {
      if (!event.target.files) {
        logger.error("No files selected");
        return;
      }

      const files = Array.from(event.target.files);

      files.forEach(async (file) => {
        const { name } = file;

        console.log({ file });

        if (name.endsWith(".zip")) {
          const unzipped = await unzip(file);

          return unzipped.forEach(
            async (zipFile) => await upload(await entryToFile(zipFile), userId),
          );
        }

        await upload(file, userId);
      });
    } catch (error) {
      console.log("error uploading files:", error);

      throw error;
    } finally {
      setIsLoading(false);
      router.refresh();
    }
  };

  const className = cn("flex items-center", withTitle && "w-full");

  return (
    <div className={className}>
      <Label
        htmlFor="dataset"
        className="hover:border-border/90 flex w-full cursor-pointer items-center rounded-sm border p-3"
      >
        {withTitle && <span className="mr-1">Upload new files</span>}
        {isLoading ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <UploadIcon size={16} className="text-secondary-foreground" />
        )}
      </Label>
      <Input
        id="dataset"
        type="file"
        accept={allowedFiles.join(", ")}
        disabled={isLoading}
        onChange={handleDatasetFileChange}
        className="hidden"
        multiple
        ref={inputRef as LegacyRef<HTMLInputElement> | undefined}
      />
    </div>
  );
}

const allowedFiles = [
  ".zip",
  ".xlsx",
  ".xls",
  // ".csv",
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
