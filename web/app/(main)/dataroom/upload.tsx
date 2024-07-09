"use client";

import { Input, inputClassName } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import logger from "@/lib/logger";
import { cn } from "@/lib/utils";
import { chunk, flatten } from "lodash";
import { UploadIcon } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ChangeEvent, LegacyRef, useRef, useState } from "react";
import { allowedFiles, entryToFile, unzip, upload } from "./utils";

export function Upload({ withTitle }: { withTitle?: boolean }) {
  // @ts-expect-error idk how to fix
  const [queue, setQueue] = useState<{ [name]: "uploading" | "uploaded" }>({});

  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>();

  const { data } = useSession();

  function updateQueue(
    name: string,
    state: "uploading" | "uploaded" | "errored",
  ) {
    return setQueue((prev) => ({ ...prev, [name]: state }));
  }

  const handleDatasetFileChange = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    if (!event.target.files) {
      logger.error("No files selected");
      return;
    }

    if (!data?.user) {
      logger.error("Not authenticated");
      return;
    }

    const files = Array.from(event.target.files);

    const list = flatten(
      await Promise.all(
        files.map(async (file) => {
          if (file.name.endsWith(".zip")) {
            const unzipped = await unzip(file);

            return await Promise.all(
              unzipped.map(async (zipEntry) => await entryToFile(zipEntry)),
            );
          }

          return file;
        }),
      ),
    );

    const chunks = chunk(list, 50);
    const userId = data?.user.id;

    chunks.forEach(async (chunkk) => {
      chunkk.forEach((entry) => updateQueue(entry.name, "uploading"));

      await upload(chunkk, userId);

      chunkk.forEach((entry) => updateQueue(entry.name, "uploaded"));

      router.refresh();
    });
  };

  function getCounter(state?: string) {
    if (state) {
      return Object.values(queue).filter((v) => v === state).length;
    }

    return Object.values(queue).length;
  }

  const className = cn("flex items-center", withTitle && "w-full");
  const uploaded = getCounter("uploaded");
  const uploading = getCounter("uploading");
  const errored = getCounter("errored");
  const total = getCounter();

  return (
    <div className={className}>
      <Label
        htmlFor="dataset"
        className={cn(
          inputClassName,
          "text-muted-foreground items-center text-sm font-normal",
        )}
      >
        {withTitle && <span className="mr-auto">upload new files</span>}
        {uploading > 0 ? (
          <>
            ({uploaded}&nbsp;ok,{errored}&nbsp;err)&nbsp;of&nbsp;{total}
          </>
        ) : (
          <UploadIcon size={16} className="text-secondary-foreground" />
        )}
      </Label>
      <Input
        id="dataset"
        type="file"
        accept={allowedFiles.join(", ")}
        onChange={handleDatasetFileChange}
        className="hidden"
        multiple
        ref={inputRef as LegacyRef<HTMLInputElement> | undefined}
      />
    </div>
  );
}
