"use client";

import { AutoTextarea } from "@/components/chat/auto-textarea";
import { useScroll } from "@/components/chat/use-scroll";
import { Button } from "@/components/ui/button";
import { useTranslations } from "@/i18n/provider";
import { useModel } from "@/lib/model-context";
import { useSocket } from "@/lib/socket/client";
import { cn } from "@/lib/utils";
import { Chat, User } from "@aleria/db";
import {
  ChartNoAxesGantt,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Pause,
} from "lucide-react";
import { FormEvent, useRef, useState } from "react";

export function Input({
  chatId,
  isStreaming,
  stop,
  chat,
  user,
}: {
  chatId?: string;
  isStreaming: boolean;
  stop: () => void;
  chat?: Chat;
  user?: User;
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [inputValue, setInputValue] = useState("");
  const { model, setModel } = useModel();

  const { socket } = useSocket();

  const t = useTranslations();

  const { isBottom, isTop, scrollToBottom, scrollToTop } = useScroll({
    scrollToBottomOnMount: true,
  });

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!inputValue.trim()) return;

    if (textareaRef.current) {
      const payload = {
        chatId,
        feed: !chatId,
        model,
        content: inputValue,
        role: "user",
        chatKind: chat?.kind,
      };

      socket?.emit("message_send", payload);

      scrollToBottom();
      setInputValue("");
      textareaRef.current.style.height = "auto";
    }
  }

  return (
    <div className="sticky bottom-0 z-50 flex w-full flex-col items-center">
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

      <div className="bg-background flex w-full flex-col gap-3 px-2 pb-6 pt-2 md:bg-transparent md:pb-4">
        <form
          className="focus-within:border-primary bg-background z-50 mx-auto mt-auto flex w-full max-w-prose flex-col items-center rounded-3xl border px-1"
          onSubmit={onSubmit}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              onSubmit(e);
            }
          }}
        >
          <div className="flex w-full items-end pr-0.5">
            <>
              <Button
                size="icon"
                variant="ghost"
                className={cn(
                  "mb-1 w-10 shrink-0 rounded-full",
                  "text-muted-foreground/50 hover:text-primary hover:bg-inherit",
                  model === "aleria_exp" && "text-primary",
                )}
                type="button"
                onClick={() => {
                  if (model === "aleria") setModel("aleria_exp");
                  if (model === "aleria_exp") setModel("aleria");
                }}
              >
                <ChartNoAxesGantt size={18} />
              </Button>
            </>

            <AutoTextarea
              ref={textareaRef}
              className="placeholder:text-muted-foreground/60 w-full rounded-none border-none bg-transparent px-0 text-base"
              rows={1}
              autoFocus
              name="content"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
            />
            {isStreaming ? (
              <Button
                size="icon"
                type="button"
                variant="secondary"
                onClick={(e) => {
                  e.preventDefault();
                  stop();
                }}
                className="text-muted-foreground/60 hover:text-primary mb-1 shrink-0 rounded-full bg-transparent hover:bg-inherit"
              >
                <Pause size={20} />
              </Button>
            ) : (
              <Button
                type="submit"
                size="icon"
                className="text-primary-foreground mb-1.5 h-9 w-9 shrink-0 rounded-full ltr:pl-0.5 rtl:pr-0.5"
              >
                <ChevronRight size={24} />
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
