"use client";

import { ChangeEvent, Dispatch, SetStateAction, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Loader2, File } from "lucide-react";
import { Agent, Document } from "@/types/common";
import { setAgent } from "@/app/actions";

import { cn } from "@/lib/utils";

interface MultiFileUploadProps {
  agent: Agent;
  hidden?: boolean;
}

const MultiFileUpload = ({ agent, hidden }: MultiFileUploadProps) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    setIsLoading(true); // Set loading to true when the file upload process starts

    const files = event.target.files || [];
    const filesArray = Array.from(files);

    try {
      await Promise.all(
        filesArray.map(async (file, index) => {
          try {
            await uploadKnowledge(file);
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

  const uploadKnowledge = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    const { id, knowledge } = agent;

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
      console.log(`File uploaded successfully ${file.name}:`, data);
      await setAgent(id, {
        ...agent,
        knowledge: [
          ...knowledge,
          ...data.map(({ doc_id, doc_metadata }) => ({
            name: doc_metadata.file_name,
            doc_id,
          })),
        ],
      });
    } catch (error) {
      console.error(`Error uploading file ${file.name}:`, error);
      throw error;
    }
  };

  return (
    <div className="flex gap-2">
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            {isLoading ? (
              <Loader2 className="animate-spin mr-2" />
            ) : (
              <label
                htmlFor="file"
                aria-disabled={isLoading}
                className="mr-2 rounded-sm text-muted-foreground cursor-pointer"
              >
                <File size={18} />
              </label>
            )}
          </TooltipTrigger>
          <TooltipContent>
            <p>Add more files to knowledge</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <Input
        id="file"
        type="file"
        accept="application/pdf"
        onChange={handleFileChange}
        multiple
        className={cn("text-sm", hidden && "hidden")}
        hidden={hidden}
      />
    </div>
  );
};

export default MultiFileUpload;
