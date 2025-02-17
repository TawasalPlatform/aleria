"use client";

import { Button, ButtonProps } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useTranslations } from "@/i18n/provider";
import logger from "@/lib/logger";
import { useSettings } from "@/lib/settings-provider";
import { cn } from "@/lib/utils";
import { archivesExts, documentsExts, tablesExts } from "@aleria/db/lib";
import { chunk, flatten } from "lodash";
import { Loader2, UploadIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  ChangeEvent,
  LegacyRef,
  PropsWithChildren,
  useRef,
  useState,
} from "react";
import { bytesToMb, entryToFile, unzip, upload } from "./utils";

export function Upload({
  userId,
  basePath,
  chatId,
  className,
  labelClassName,
  children,
  ...props
}: ButtonProps &
  PropsWithChildren & {
    userId: string;
    chatId?: string | undefined;
    basePath?: string | undefined | null;
    labelClassName?: string;
  }) {
  const t = useTranslations();
  // @ts-expect-error idk how to fix
  const [queue, setQueue] = useState<{ [name]: "uploading" | "uploaded" }>({});
  const { storageLimit, settings } = useSettings();

  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>();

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
      logger.error("no files selected");
      return;
    }

    const files = Array.from(event.target.files);
    const filesSize = files
      .map((file) => file.size)
      .reduce((total, size) => total + size, 0);
    const availableStorage =
      Number(storageLimit) - Number(settings?.storageUsed);

    if (!storageLimit || bytesToMb(filesSize) <= availableStorage) {
      const list = flatten(
        await Promise.all(
          files.map(async (file) => {
            if (file.name.endsWith(".zip")) {
              const unzipped = await unzip(file, undefined, availableStorage);

              return await Promise.all(
                unzipped.map(async (zipEntry) => await entryToFile(zipEntry)),
              );
            }
            return file;
          }),
        ),
      );

      const chunks = chunk(list, 20);

      chunks.forEach(async (chunk) => {
        chunk.forEach((entry) => updateQueue(entry.name, "uploading"));

        //userId this is totally unsafe
        await upload(chunk, userId, basePath, chatId);

        chunk.forEach((entry) => updateQueue(entry.name, "uploaded"));

        router.refresh();
      });
    }
  };

  function getCounter(state?: string) {
    if (state) {
      return Object.values(queue).filter((v) => v === state).length;
    }

    return Object.values(queue).length;
  }

  const uploaded = getCounter("uploaded");
  const uploading = getCounter("uploading");
  const errored = getCounter("errored");
  const total = getCounter();

  if (uploading > 0) {
    return (
      <TooltipProvider>
        <Tooltip defaultOpen>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              className={cn(
                "hover:text-primary flex gap-2 hover:bg-inherit",
                className,
              )}
            >
              <Loader2 className="text-primary animate-spin" size={18} />{" "}
              {total} uploading
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom" align="start">
            <p>
              {uploaded} uploaded, {errored} errors of {total} total
            </p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return (
    <>
      <Button
        variant="ghost"
        size={!children ? "icon" : "default"}
        asChild
        {...props}
        className={cn("hover:text-primary hover:bg-inherit", className)}
      >
        <Label
          htmlFor="dataroom-upload"
          className={cn(
            "flex cursor-pointer items-center gap-2",
            labelClassName,
          )}
        >
          <UploadIcon size={18} />
          {children}
        </Label>
      </Button>
      <Input
        id="dataroom-upload"
        type="file"
        accept={[...tablesExts, ...documentsExts, ...archivesExts].join(", ")}
        onChange={handleDatasetFileChange}
        className="hidden"
        multiple
        ref={inputRef as LegacyRef<HTMLInputElement> | undefined}
      />
    </>
  );
}
