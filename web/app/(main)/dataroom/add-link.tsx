"use client";

import { ingestUrls } from "@/app/(main)/dataroom/actions";
import { Button } from "@/components/ui/button";
import { Input, inputClassName } from "@/components/ui/input";
import { useTranslations } from "@/i18n/provider";
import { cn } from "@/lib/utils";
import { StrippedDoc } from "@aleria/db";
import { ChevronRight, LinkIcon } from "lucide-react";
import { useRef } from "react";

export function AddLink({
  chatId,
  folder,
}: {
  chatId?: string;
  folder?: StrippedDoc;
}) {
  const t = useTranslations();
  const inputRef = useRef<HTMLInputElement>(null);

  const addUrl = (formData: FormData) => {
    if (inputRef.current) {
      inputRef.current.value = "";
      inputRef.current.focus();
    }
    if (folder) {
      formData.append("defaultPath", folder?.filePath);
    }
    ingestUrls(formData);
  };

  return (
    <div className="flex items-center gap-2">
      <form action={addUrl} className={cn(inputClassName, "flex items-center")}>
        <LinkIcon size={16} className="text-muted-foreground" />

        {chatId && <input type="hidden" name="chatId" value={chatId} />}
        <Input
          type="url"
          placeholder={t.dataroom.addLink}
          name="urls"
          required
          ref={inputRef}
          className="rounded-xl border-none bg-transparent text-base focus-visible:ring-0 focus-visible:ring-offset-0"
        />
        <Button
          type="submit"
          variant="ghost"
          className="hover:text-primary pl-1 pr-0 hover:bg-transparent"
        >
          <ChevronRight size={16} />
        </Button>
      </form>
    </div>
  );
}
