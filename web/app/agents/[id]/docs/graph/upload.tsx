"use client";

import { uploadDataset } from "@/app/agents/[id]/docs/graph/actions";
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
      const fileNames = Array.from(event.target.files).map((file) => file.name);

      logger.info("Uploading files", { filenames: fileNames.join(", ") });
      const formData = new FormData();

      Array.from(event.target.files).forEach((file) => {
        formData.append(`files`, file);
      });

      formData.append("userId", userId);
      fileNames.forEach((name) => {
        formData.append('fileNames', name)
      })

      await uploadDataset(formData, agentId);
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
