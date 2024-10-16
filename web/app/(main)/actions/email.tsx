"use client";

import { Check, ChevronRight, Loader2 } from "lucide-react";
import Markdown from "react-markdown";

import { sendEmail } from "@/app/(main)/feed/actions";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useTranslations } from "@/i18n/provider";

type Result = {
  error?: string;
  isSent: boolean;
};

type Params = {
  to_email: string;
  subject: string;
  body_markdown: string;
};

export const Email = ({
  result,
  params,
  userId,
  id,
  chatId,
}: {
  result: Result;
  params: Params;
  userId: string;
  id: string;
  chatId: string | null;
}) => {
  const t = useTranslations();
  return (
    <div className="flex max-w-[655px] flex-1 flex-col rounded-lg border">
      <div className="flex items-start p-4">
        <div className="flex items-start gap-4 text-sm">
          <Avatar>
            <AvatarImage alt={params?.to_email} />
            <AvatarFallback>
              {params?.to_email
                ?.split(" ")
                .map((chunk: string) => chunk[0])
                .join("")}
            </AvatarFallback>
          </Avatar>
          <div className="grid gap-1">
            <p className="flex items-center gap-2 font-semibold">
              {params?.subject}
            </p>
            <p className="line-clamp-1 text-xs">
              <span className="font-medium">{t.actions.email.to}</span>{" "}
              {params?.to_email}
            </p>
          </div>
        </div>
        <div className="text-muted-foreground ms-auto text-right">
          <span suppressHydrationWarning className="text-xs">
            {!result && <Loader2 size={16} className="animate-spin" />}
            {!result?.isSent ? (
              <Button
                size="sm"
                onClick={() => sendEmail(userId, id, chatId, params)}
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
          {params?.body_markdown}
        </Markdown>
      </div>

      {result?.error && (
        <p className="flex items-center font-semibold text-red-700">
          <ChevronRight size={20} />{" "}
          {t.format(t.actions.email.error, { error: result?.error })}
        </p>
      )}
    </div>
  );
};
