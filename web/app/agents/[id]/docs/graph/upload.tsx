"use client";

import { Input } from "@/components/ui/input";
import logger from "@/lib/logger";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { ChangeEvent, useState } from "react";

export function Upload({
  agentId,
  userId,
}: {
  agentId: string;
  userId: string;
}) {
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const router = useRouter();

  async function uploadDataset(files: FileList) {
    const formData = new FormData();

    Array.from(files).forEach((file) => {
      formData.append(`files`, file);
    });

    formData.append("userId", userId);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_JOBS_API_URL}/ingest/${agentId}`,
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
  }

  // actually i don't liek it, need to change to ssr ASAP
  const handleDatasetFileChange = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    setIsLoading(true);

    try {
      if (!event.target.files) {
        logger.error("No files selected");
        return;
      }
      logger.info("Uploading files", event.target.files);
      await uploadDataset(event.target.files);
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
      <Input
        id="dataset"
        type="file"
        accept={allowedFiles.join(", ")}
        onChange={handleDatasetFileChange}
        className="w-full"
        multiple
        // {...{
        //   webkitdirectory: "",
        // }}
      />
      {isLoading && <Loader2 size={24} className="ml-1 animate-spin" />}
    </div>
  );
}

const allowedFiles = [
  ".zip",
  ".xlsx",
  ".xls",
  ".csv",
  ".ppt",
  ".pptx",
  ".ppsx",
  ".doc",
  ".docx",
  ".pdf",
  ".txt",
  ".json",
  ".xml",
  ".html",
  ".msg",
];
