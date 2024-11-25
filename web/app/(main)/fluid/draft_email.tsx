"use client";

import { Check, ChevronRight, Loader2 } from "lucide-react";
import Markdown from "react-markdown";

import { sendEmail } from "@/app/(main)/feed/actions";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useTranslations } from "@/i18n/provider";

type Result = {
  message: string;
  isSent: boolean;
  toEmail: string;
  subject: string;
  bodyMarkdown: string;
} & {
  error?: any;
};

export const draft_email = ({
  content: { result, error },
  userId,
  id,
  chatId,
}: {
  content: {
    result?: Result;
    error?: any;
    userId: string;
    id: string;
    chatId: string | null;
  };
  userId: string;
  id: string;
  chatId: string;
}) => {
  const t = useTranslations();
  return (
    <div className="flex max-w-[655px] flex-1 flex-col rounded-lg border">
      <div className="flex items-start p-4">
        <div className="flex items-start gap-4 text-sm">
          <Avatar>
            <AvatarImage alt={result?.toEmail} />
            <AvatarFallback>
              {result?.toEmail
                ?.split(" ")
                .map((chunk: string) => chunk[0])
                .join("")}
            </AvatarFallback>
          </Avatar>
          <div className="grid gap-1">
            <p className="flex items-center gap-2 font-semibold">
              {result?.subject}
            </p>
            <p className="line-clamp-1 text-xs">
              <span className="font-medium">{t.actions.email.to}</span>
              {result?.toEmail}
            </p>
          </div>
        </div>
        <div className="text-muted-foreground ms-auto text-right">
          <span suppressHydrationWarning className="text-xs">
            {!result && <Loader2 size={16} className="animate-spin" />}
            {result && !result?.isSent ? (
              <Button
                size="sm"
                onClick={() =>
                  sendEmail(
                    userId,
                    id,
                    chatId,
                    result.toEmail,
                    result.subject,
                    result.bodyMarkdown,
                  )
                }
              >
                {t.actions.email.sendButton}
              </Button>
            ) : (
              <Check size={20} className="text-primary" />
            )}
          </span>
        </div>
      </div>
      <Separator />
      <div className="flex-1 p-4 text-sm">
        <Markdown className="prose prose-slate prose-sm dark:prose-invert">
          {result?.bodyMarkdown}
        </Markdown>
      </div>

      {error && (
        <p className="flex items-center font-semibold text-red-700">
          <ChevronRight size={20} />
          {t.format(t.actions.email.error, { error: error?.message })}
        </p>
      )}
    </div>
  );
};
