"use client";

import { attachFiles } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Attachment } from "@/lib/chat/use-chat";
import logger from "@/lib/logger";
import { ImageIcon } from "lucide-react";
import {
  ChangeEvent,
  Dispatch,
  LegacyRef,
  SetStateAction,
  useRef,
} from "react";

export function Attach({
  update,
}: {
  update: Dispatch<SetStateAction<Attachment[]>>;
}) {
  const inputRef = useRef<HTMLInputElement>();

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files) {
      logger.error("No files selected");
      return;
    }

    const files = Array.from(event.target.files);
    const formData = new FormData();

    for (const file of files) {
      formData.append("files", file);
    }

    const attachmentsResult = await attachFiles(formData);

    update(
      attachmentsResult.map((name, i) => ({
        name,
        preview: URL.createObjectURL(files[i]),
      })),
    );
  };

  return (
    <>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              size="icon"
              variant="ghost"
              className="hover:text-primary text-muted-foreground shrink-0 rounded-full hover:bg-inherit"
              type="button"
              asChild
            >
              <Label htmlFor="dataset" className="cursor-pointer">
                <ImageIcon size={18} />
              </Label>
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p className="text-muted-foreground">
              experimental vision ai, images only
            </p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <Input
        id="dataset"
        type="file"
        accept="image/png, image/gif, image/jpeg"
        onChange={handleFileChange}
        className="hidden"
        ref={inputRef as LegacyRef<HTMLInputElement> | undefined}
      />
    </>
  );
}
