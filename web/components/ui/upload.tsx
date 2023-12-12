"use client";

import { ChangeEvent, useState } from "react";
import { Input } from "./input";
import { Button } from "./button";
import { Loader } from "lucide-react";
import { UseFormReturn } from "react-hook-form";
import { Config, Document } from "@/types/common";

const MultiFileUpload = ({ form }: { form?: UseFormReturn<Config> }) => {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files || [];
    setSelectedFiles(Array.from(files));
  };

  const handleUpload = () => {
    setIsLoading(true);

    // Using Promise.all to wait for all fetch requests to complete
    Promise.all(
      selectedFiles.map((file, index) => {
        const formData = new FormData();
        formData.append("file", file);

        return fetch("http://localhost:8001/v1/ingest", {
          method: "POST",
          body: formData,
          headers: {
            Accept: "application/json",
          },
        })
          .then((response) => response.json())
          .then(({ data }: { data: Document[] }) => {
            console.log(`File ${index + 1} uploaded successfully:`, data);
            if (form) {
              form.setValue(
                "knowledge",
                form.getValues("knowledge").concat(data.stri)
              );
            }
          })
          .catch((error) => {
            console.error(`Error uploading file ${index + 1}:`, error);
          });
      })
    ).finally(() => {
      setIsLoading(false); // This will be executed after all files are processed
    });
  };

  console.log(isLoading);

  return (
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
  );
};

export default MultiFileUpload;
