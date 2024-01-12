"use client";

import { ChangeEvent, Dispatch, SetStateAction, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { Agent, Document } from "@/types/common";

interface MultiFileUploadProps {
  agent: Agent;
  setAgent: Dispatch<SetStateAction<Agent>>;
  isLoading: boolean;
  setIsLoading: Dispatch<SetStateAction<boolean>>;
}

const MultiFileUpload = ({
  setAgent,
  isLoading,
  setIsLoading,
}: MultiFileUploadProps) => {
  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    setIsLoading(true); // Set loading to true when the file upload process starts

    const files = event.target.files || [];
    const filesArray = Array.from(files);

    try {
      await Promise.all(
        filesArray.map(async (file, index) => {
          try {
            await uploadFile(file, index);
          } catch (error) {
            // Handle errors during file upload
            console.error(`Error uploading file ${index + 1}:`, error);
            throw error; // Re-throw the error to be caught outside the Promise.all
          }
        })
      );

      // All files are uploaded successfully
    } catch (error) {
      // Handle errors if any of the file uploads failed
      console.error("Error uploading files:", error);
    } finally {
      setIsLoading(false); // Set loading to false when the file upload process completes (either success or failure)
    }
  };

  const uploadFile = async (file: File, index: number) => {
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/v2/ingest`,
        {
          method: "POST",
          body: formData,
          headers: {
            Accept: "application/json",
          },
        }
      );

      const { data }: { data: Document[] } = await response.json();
      console.log(`File ${index + 1} uploaded successfully:`, data);
      setAgent((prevAgent) => ({
        ...prevAgent,
        knowledge: [
          ...prevAgent.knowledge,
          ...data.map(({ doc_id, doc_metadata }) => ({
            name: doc_metadata.file_name,
            doc_id,
          })),
        ],
      }));
    } catch (error) {
      console.error(`Error uploading file ${index + 1}:`, error);
      throw error;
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
        {isLoading && (
          <Button type="button" variant="ghost" disabled>
            <Loader2 className="animate-spin" />
          </Button>
        )}
      </div>
    </div>
  );
};

export default MultiFileUpload;
