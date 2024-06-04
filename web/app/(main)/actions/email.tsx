"use client";

import { Check, ChevronRight, Loader2 } from "lucide-react";
import Markdown from "react-markdown";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";

type Result = {
  error?: string;
}

type Params = {
  to_email: string;
  subject: string;
  body_markdown: string;
}

export const Email = ({ result, params }: { result: Result; params: Params, id?: string } ) => {
  return (
    <div className="border rounded-lg flex flex-1 flex-col">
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
            <p className="font-semibold flex gap-2 items-center">
              {params?.subject}
            </p>
            <p className="line-clamp-1 text-xs">
              <span className="font-medium">To:</span> {params?.to_email}
            </p>
          </div>
        </div>
        <div className="ml-auto text-right text-muted-foreground">
          <span suppressHydrationWarning className="text-xs">
            {!result && <Loader2 size={16} className="animate-spin" />}
            {result && <Check size={16} className="text-primary" />}
          </span>
        </div>
      </div>
      <Separator />
      <div className="flex-1 whitespace-pre-wrap p-4 text-sm">
        <Markdown className="prose prose-slate prose-sm dark:prose-invert">
          {params?.body_markdown}
        </Markdown>
      </div>

      {result?.error && (
        <p className="text-red-700 font-semibold flex items-center">
          <ChevronRight size={20} /> Error: {result?.error}
        </p>
      )}
    </div>
  );
};
