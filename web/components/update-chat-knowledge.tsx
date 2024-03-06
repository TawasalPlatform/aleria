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
import { Agent, Knowledge } from "@/types/common";
import { uploadKnowledge } from "@/lib/uploadKnowledge";
import { useRouter } from "next/navigation";

import { cn } from "@/lib/utils";
import { updateAgent } from "@/app/actions";
import { toast } from "sonner";
import { getDefaultActionPrompt, getExpSystemPrompt } from "@/components/Chat/prompts";

interface UploadChatKnowledgeProps {
  agent: Agent;
  hidden?: boolean;
}

export const UpdateChatKnowledge = ({
  agent,
  hidden,
}: UploadChatKnowledgeProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<Knowledge[]>([]);
  const router = useRouter();

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    setIsLoading(true);

    const { knowledge, actions_prompt } = agent || {};
    const files = event.target.files || [];
    const filesArray = Array.from(files);

    try {
      for(let i = 0; i < filesArray.length; i++) {
        try {
          const uploadedFile: Knowledge[] = await uploadKnowledge(filesArray[i]);
          uploadedFile.map((file) => uploadedFiles.push(file));
          toast(`File ${uploadedFile[0]?.name} uploaded successfully`);
        } catch (error) {
          console.error(`Error uploading file ${i + 1}:`, error);
        }
      }
      await updateAgent(agent.id, {
        ...agent,
        knowledge: [
          ...knowledge,
          ...uploadedFiles
        ],
        actions_prompt: getDefaultActionPrompt(
          actions_prompt,[...knowledge, ...uploadedFiles]?.map(({ doc_id }) => doc_id) || []
        )
      });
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
        accept="application/pdf, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        onChange={handleFileChange}
        multiple
        className={cn("text-sm", hidden && "hidden")}
        hidden={hidden}
      />
    </div>
  );
};
