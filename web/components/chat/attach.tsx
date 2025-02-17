"use client";

import { attachFiles } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
// import { Progress } from "@/components/ui/progress";
import { Attachment } from "@/lib/chat/use-chat";
import logger from "@/lib/logger";
import { useSettings } from "@/lib/settings-provider";
import useServerAction from "@/lib/useServerAction";
import { cn } from "@/lib/utils";
import { uploadableExts } from "@aleria/db/lib";
import { Loader2, PaperclipIcon } from "lucide-react";
import {
  ChangeEvent,
  Dispatch,
  LegacyRef,
  SetStateAction,
  useRef,
} from "react";

export function Attach({
  update,
  disabled,
  chatId,
}: {
  update: Dispatch<SetStateAction<Attachment[]>>;
  disabled: boolean;
  chatId?: string;
}) {
  const inputRef = useRef<HTMLInputElement>();
  const [attach, isLoading] = useServerAction<FormData, string[]>(attachFiles);
  const { subscription, storageLimit, settings } = useSettings();
  const isStorageExceeded =
    Number(settings?.storageUsed) >= Number(storageLimit);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files) {
      logger.error("No files selected");
      return;
    }

    const files = Array.from(event.target.files);
    const maxFiles = 5;
    const formData = new FormData();
    if (chatId) formData.append("chatId", chatId);

    for (let i = 0; i < Math.min(files.length, maxFiles); i++) {
      formData.append("files", files[i]);
    }

    const attachmentsResult = (await attach(formData)) || [];

    update(
      attachmentsResult.map((name, i) => ({
        name,
        preview: URL.createObjectURL(files[i]),
      })),
    );
  };

  return (
    <>
      <Button
        size="icon"
        variant="ghost"
        className={cn(
          "mb-1 shrink-0 rounded-full",
          disabled
            ? "text-muted-foreground/50 hover:text-muted-foreground/50 hover:bg-background cursor-not-allowed"
            : "text-muted-foreground hover:text-primary hover:bg-inherit",
        )}
        type="button"
        asChild
        disabled={disabled}
      >
        {isLoading ? (
          <Label>
            <Loader2 className="text-primary animate-spin" size={18} />
          </Label>
        ) : (
          <Label htmlFor="dataset" className="cursor-pointer">
            <PaperclipIcon size={18} />
          </Label>
        )}
      </Button>

      {/* {!!storageLimit && !!settings?.storageUsed && (
        <div className="my-2 flex items-center gap-2 px-3">
          <Progress
            className="text-primary flex w-[150px] flex-1 self-center"
            value={(settings?.storageUsed / storageLimit) * 100}
          />
          <p className="text-muted-foreground text-sm">
            {formatStorage(storageLimit - settings?.storageUsed)} {t.left}
          </p>
        </div>
      )} */}

      <Input
        id="dataset"
        type="file"
        accept={uploadableExts.join(",")}
        onChange={handleFileChange}
        className="hidden"
        multiple
        disabled={disabled || isStorageExceeded}
        ref={inputRef as LegacyRef<HTMLInputElement> | undefined}
      />
    </>
  );
}
