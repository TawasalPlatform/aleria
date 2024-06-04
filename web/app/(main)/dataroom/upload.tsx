"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import logger from "@/lib/logger";
import { Loader2, UploadIcon } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ChangeEvent, LegacyRef, useRef, useState } from "react";

export function Upload() {
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>();

  const { data } = useSession();

  const handleDatasetFileChange = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    setIsLoading(true);

    try {
      if (!event.target.files) {
        logger.error("No files selected");
        return;
      }

      const formData = new FormData();

      Array.from(event.target.files).forEach((file) => {
        formData.append(`files`, file);
      });

      formData.append("userId", data?.user.id);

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

        const res = await response.json();

        console.log({ res });

        return res;
      } catch (err) {
        console.error(`uploading file: ${err}`);

        throw err;
      }
    } catch (error) {
      console.log("Error uploading files:", error);
      throw error;
    } finally {
      setIsLoading(false);
      router.refresh();
    }
  };

  return (
    <div className="flex items-center">
      <Label
        htmlFor="dataset"
        className="flex items-center p-2.5 bg-secondary hover:bg-secondary/90 rounded-sm cursor-pointer"
      >
        {isLoading ? (
          <Loader2 size={20} className="animate-spin" />
        ) : (
          <UploadIcon size={20} className="text-secondary-foreground" />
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
  ".pdf",
  ".txt",
  ".json",
  ".xml",
  ".html",
  ".msg",
];
