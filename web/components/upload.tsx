"use client";

import { ChangeEvent, Dispatch, SetStateAction, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader } from "lucide-react";
import { Config, Document } from "@/types/common";

interface MultiFileUploadProps {
  config: Config;
  setConfig: Dispatch<SetStateAction<Config>>;
  isLoading: boolean;
  setIsLoading: Dispatch<SetStateAction<boolean>>;
}

const MultiFileUpload = ({
  config,
  setConfig,
  isLoading,
  setIsLoading,
}: MultiFileUploadProps) => {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files || [];
    setSelectedFiles(Array.from(files));
  };

  const uploadFile = async (file: File, index: number) => {
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("https://aleria2.stage.twl.ae/v1/ingest", {
        method: "POST",
        body: formData,
        headers: {
          Accept: "application/json",
        },
      });

      const { data }: { data: Document[] } = await response.json();
      console.log(`File ${index + 1} uploaded successfully:`, data);
      setConfig({
        ...config,
        knowledge: [
          ...config.knowledge,
          ...data.map(({ doc_id, doc_metadata }) => ({
            name: doc_metadata.file_name,
            doc_id,
          })),
        ],
      });
    } catch (error) {
      console.error(`Error uploading file ${index + 1}:`, error);
    }
  };

  const handleUpload = async () => {
    setIsLoading(true);

    try {
      await Promise.all(
        selectedFiles.map(async (file, index) => {
          await uploadFile(file, index);
        })
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2">
        <Input
          type="file"
          accept="application/pdf"
          onChange={handleFileChange}
          multiple
        />
        <Button
          type="button"
          onClick={handleUpload}
          disabled={selectedFiles.length === 0 || isLoading}
        >
          {isLoading ? <Loader className="animate-spin" /> : "Upload"}
        </Button>
      </div>
    </div>
  );
};

export default MultiFileUpload;
