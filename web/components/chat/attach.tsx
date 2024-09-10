"use client";

import { attachFiles } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import logger from "@/lib/logger";
import { Attached } from "@aleria/db";
import { Paperclip } from "lucide-react";
import {
  ChangeEvent,
  Dispatch,
  LegacyRef,
  SetStateAction,
  useRef,
} from "react";

export function Attach({
  setAttached,
}: {
  setAttached: Dispatch<SetStateAction<Attached[]>>;
}) {
  const inputRef = useRef<HTMLInputElement>();

  const handleDatasetFileChange = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    if (!event.target.files) {
      logger.error("No files selected");
      return;
    }

    const files = Array.from(event.target.files);

    const formData = new FormData();

    for (const file of files) {
      formData.append("files", file);
    }

    const attachedResult = await attachFiles(formData);

    setAttached(attachedResult);
  };

  return (
    <>
      <Button
        size="icon"
        variant="ghost"
        className="mb-1 shrink-0 rounded-full"
        asChild
      >
        <Label htmlFor="dataset">
          <Paperclip size={20} className="text-muted-foreground" />
        </Label>
      </Button>
      <Input
        id="dataset"
        type="file"
        accept="image/png, image/gif, image/jpeg"
        onChange={handleDatasetFileChange}
        className="hidden"
        multiple
        ref={inputRef as LegacyRef<HTMLInputElement> | undefined}
      />
    </>
  );
}
