"use client";

import { ChangeEvent, useState } from "react";
import { Input } from "@/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Loader2, File } from "lucide-react";
import { Presentation } from "@/types/common";
import { uploadKnowledge } from "@/lib/uploadKnowledge";
import { useRouter } from "next/navigation";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { setPresentation } from "@/app/actions";
import { toast } from "sonner";

interface UploadChatKnowledgeProps {
  presentation: Presentation;
  hidden?: boolean;
}

export const UpdateChatKnowledge = ({
  presentation,
  hidden,
}: UploadChatKnowledgeProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { knowledge } = presentation || {};

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    setIsLoading(true);

    const files = event.target.files || [];
    const filesArray = Array.from(files);
    const uploadedFiles = [];

    try {
      for(let i = 0; i < filesArray.length; i++) {
        try {
          const uploadedFile = await uploadKnowledge(filesArray[i]);
          uploadedFiles.push(uploadedFile)
        } catch (error) {
          console.error(`Error uploading file ${i + 1}:`, error);
        }
      }
      await setPresentation({
        ...presentation,
        knowledge: [
          ...knowledge,
          ...uploadedFiles
        ],
      });
      toast('Files uploaded successfully');
    } catch (error) {
      console.log("Error uploading files:", error);
      throw error;
    } finally {
      setIsLoading(false);
      router.refresh();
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
              <Button variant="outline">
                <label
                  htmlFor="file"
                  aria-disabled={isLoading}
                  className="mr-2 rounded-sm cursor-pointer flex items-center gap-2"
                >
                  Upload
                  <File size={18} />
                </label>
              </Button>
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
        accept="application/pdf, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        onChange={handleFileChange}
        multiple
        className={cn("text-sm", hidden && "hidden")}
        hidden={hidden}
      />
    </div>
  );
};
