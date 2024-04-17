import { format } from "date-fns";
import { Check, ChevronRight, Loader2 } from "lucide-react";
import Markdown from "react-markdown";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { ToolArgs, ToolResult } from "@/types/common";

interface Email {
  params?: ToolArgs | undefined;
  result?: ToolResult | undefined;
}

export const Email = ({ result, params }: Email) => {
  // return <div>{JSON.stringify({ params, result }, null, 2)}</div>;
  // { "params": { "to_email": "aleria@erodionov.ru", "subject": "Information Request", "body_markdown": "Dear Aleria,\n\nThis email is regarding the recent conversation. If you have any questions, please don't hesitate to reply.\n\nBest,\n[Your Name]" }, "result": { "message": "Email sent successfully.", "email_response": { "id": "723ef0fc-2fee-462a-be6c-7b39659c2946" } } }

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
              {params?.to_email}
              {!result && <Loader2 size={16} className="animate-spin" />}
              {result && <Check size={16} className="text-primary" />}
            </p>
            <p className="line-clamp-1 text-xs">{params?.subject}</p>
            <p className="line-clamp-1 text-xs">
              <span className="font-medium">Reply-To:</span> {params?.to_email}
            </p>
          </div>
        </div>
        <div className="ml-auto text-right text-muted-foreground">
          <span className="text-xs">{format(new Date(), "PPpp")}</span>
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
