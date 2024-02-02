import { Message } from "ai";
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
  messages: Message[];
  onClear: () => void;
}

export default function ChatSendForm({
  onSubmit,
  inputValue,
  onChange,
  agent,
  preview,
  isLoading,
  messages,
  onClear
}: ChatSendForm) {

  return (
    <div className="w-full p-[1%] bg-card absolute left-0 bottom-0 h-[90px]">
      {/* btw probably markup is bad, tested on macbook only, try to fix? */}
      {messages?.length > 5 && (
        <div className="bg-destructive text-destructive-foreground text-sm px-4 py-2 -mt-10 -mx-2 mb-2">
          Action Model is small and becoming crazy on 5+ messages.{" "}
          <Button
            variant="link"
            className="p-0 m-0 underline underline-offset-4 rounded-none text-inherit h-auto"
            onClick={onClear}
          >
            Clear chat
          </Button>{" "}
          for more stable results.
        </div>
      )}
      <form onSubmit={onSubmit} className="w-full flex items-center ">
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
      <p className="text-xs text-destructive mt-2 ml-10 whitespace-nowrap">
        Can be inaccurate, wrong, messy. Proceed with caution. Action Model is
        very alpha software.
      </p>
    </div>
  );
}
