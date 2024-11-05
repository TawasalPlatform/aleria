"use client";

import { Attach } from "@/components/chat/attach";
import { AutoTextarea } from "@/components/chat/auto-textarea";
import { useScroll } from "@/components/chat/use-scroll";
import { Button } from "@/components/ui/button";
import { useTranslations } from "@/i18n/provider";
import { Attachment } from "@/lib/chat/use-chat";
import { useModel } from "@/lib/model-context";
import { useSocket } from "@/lib/socket/client";
import { ChevronDown, ChevronRight, ChevronUp, X } from "lucide-react";
import Image from "next/image";
import { FormEvent, useRef, useState } from "react";

export function Input({ chatId }: { chatId?: string }) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [inputValue, setInputValue] = useState("");
  const { model } = useModel();

  const { socket } = useSocket();

  const [attachments, setAttachments] = useState<Attachment[]>([]);

  const t = useTranslations();

  const { isBottom, isTop, scrollToBottom, scrollToTop } = useScroll({
    scrollToBottomOnMount: true,
  });

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!inputValue) return;

    if (textareaRef.current) {
      const payload = {
        chatId,
        feed: chatId ? false : true,
        model,
        content: inputValue,
        role: "user",
        attachments: attachments.map(({ name }) => name),
      };

      socket?.emit("message_send", payload);
      scrollToBottom();
      setAttachments([]);
      setInputValue("");
      textareaRef.current.style.height = "auto";
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      onKeyDown={(e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          onSubmit(e);
        }
      }}
      className="sticky bottom-0 mx-auto mt-auto flex w-full max-w-prose flex-col items-center px-2 pb-6 md:pb-2"
    >
      {isBottom ? (
        !isTop && (
          <Button
            className="hover:text-primary text-muted-foreground/50 mb-1.5 h-5 w-5 rounded-full border-0 bg-transparent hover:bg-transparent"
            variant="outline"
            size="icon"
            type="button"
            onClick={scrollToTop}
          >
            <ChevronUp size={20} />
          </Button>
        )
      ) : (
        <Button
          className="hover:text-primary text-muted-foreground/50 mb-1.5 h-5 w-5 rounded-full border-0 bg-transparent hover:bg-transparent"
          variant="outline"
          size="icon"
          type="button"
          onClick={scrollToBottom}
        >
          <ChevronDown size={20} />
        </Button>
      )}

      <div className="focus-within:border-primary bg-background z-50 flex w-full flex-col items-center rounded-3xl border px-1">
        {attachments.length > 0 && (
          <div className="flex w-full items-center gap-2 px-2 pt-2">
            {attachments.map(({ name, preview }, index) => (
              <div className="group relative rounded-3xl" key={name}>
                <Button
                  className="invisible absolute right-0 h-8 w-8 rounded-full hover:bg-transparent hover:text-red-500 group-hover:visible"
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    const newAttachments = attachments.filter(
                      (_, i) => i !== index,
                    );
                    setAttachments(newAttachments);
                  }}
                >
                  <X size={18} className="text-red-500" />
                </Button>
                <Image
                  className="max-h-40 rounded-xl object-contain"
                  src={preview}
                  alt={name}
                  width={100}
                  height={100}
                />
              </div>
            ))}
          </div>
        )}
        <div className="flex w-full items-end pr-0.5">
          {!process.env.NEXT_PUBLIC_FEATURE_NO_VL ? (
            <Attach update={setAttachments} />
          ) : (
            <div className="w-5" />
          )}
          <AutoTextarea
            ref={textareaRef}
            placeholder={t.chat.sendPlaceholder}
            className="placeholder:text-muted-foreground/60 w-full rounded-none border-none px-0"
            rows={1}
            autoFocus
            name="message"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />

          <Button
            type="submit"
            size="icon"
            variant={!inputValue.trim() ? "ghost" : "default"}
            className="text-primary-foreground mb-1.5 h-9 w-9 shrink-0 rounded-full ltr:pl-0.5 rtl:pr-0.5"
            disabled={!inputValue.trim()}
          >
            <ChevronRight size={24} />
          </Button>
        </div>
      </div>
    </form>
  );
}
