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
  isEditing: boolean
}

export default function ChatSendForm({
  onSubmit,
  inputValue,
  onChange,
  agent,
  preview,
  isLoading,
  isEditing
}: ChatSendForm) {
  return (
    <div className="w-full p-[1%] bg-card absolute left-0 bottom-0 h-[90px]">
      <form onSubmit={onSubmit} className="w-full flex items-center ">
        {!preview && agent && <UpdateChatKnowledge hidden agent={agent} />}
        <Textarea
          placeholder="Message…"
          value={inputValue}
          onChange={onChange}
          rows={1}
          className="text-md min-h-[44px]"
        />
        <Button type="submit" className="ml-4" disabled={isLoading || isEditing}>
          {isLoading ? (
            <Loader2 className="animate-spin" />
          ) : (
            <>
              Send <ChevronRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </form>
      <p className="text-xs text-destructive mt-2 ml-10 whitespace-nowrap">
        Can be inaccurate, wrong, messy. Proceed with caution. Action Model is
        very alpha software.
      </p>
    </div>
  );
}
