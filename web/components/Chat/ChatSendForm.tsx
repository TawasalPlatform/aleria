import { UpdateChatKnowledge } from "@/components/update-chat-knowledge";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ChevronRight, Loader2 } from "lucide-react";
import { Agent } from "@/types/common";
import { ChangeEventHandler, FormEvent } from "react";

interface ChatSendForm {
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  agent: Agent | undefined;
  preview: boolean | undefined;
  inputValue: string;
  isLoading: boolean;
  onChange: ChangeEventHandler<HTMLTextAreaElement> | undefined;
}

export default function ChatSendForm({
  onSubmit,
  inputValue,
  onChange,
  agent,
  preview,
  isLoading,
}: ChatSendForm) {
  return (
    <div className="py-3 bg-card fixed bottom-0 right-0 left-[19rem]">
      <form onSubmit={onSubmit} className="w-3/4 flex items-center">
        {!preview && agent && <UpdateChatKnowledge hidden agent={agent} />}
        <Textarea
          placeholder="Message…"
          value={inputValue}
          onChange={onChange}
          rows={1}
          className="text-md min-h-[44px]"
        />
        <Button type="submit" className="ml-4" disabled={isLoading}>
          {isLoading ? (
            <Loader2 className="animate-spin" />
          ) : (
            <>
              Send <ChevronRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </form>
      <p className="text-xs text-destructive mt-2 ml-10">
        Can be inaccurate, wrong, messy. Proceed with caution. Action Model is
        very alpha software.
      </p>
    </div>
  );
}
