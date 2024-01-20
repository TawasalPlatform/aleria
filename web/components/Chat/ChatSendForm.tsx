import { UpdateChatKnowledge } from "@/components/update-chat-knowledge";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ChevronRight, Loader2 } from "lucide-react";
import { Agent } from "@/types/common";
import { ChangeEventHandler, FormEvent } from "react";

interface ChatSendForm {
  onSubmit: (e: FormEvent<HTMLFormElement>) => void
  agent: Agent | undefined
  preview: boolean | undefined
  inputValue: string
  isLoading: boolean
  onChange: ChangeEventHandler<HTMLTextAreaElement> | undefined
}

export default function ChatSendForm({ onSubmit, inputValue, onChange, agent, preview, isLoading }: ChatSendForm) {
  return (
    <div className="px-4 pt-3 pb-3 bg-card sticky bottom-0">
      <form
        onSubmit={onSubmit}
        className="min-w-[30rem] flex items-center"
      >
        {!preview && agent && <UpdateChatKnowledge hidden agent={agent} />}
        <Textarea
          placeholder="Message…"
          value={inputValue}
          onChange={onChange}
          className="text-md"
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
      <p className="text-xs text-muted-foreground mt-2">
        Can be inaccurate. Proceed with caution. Alpha software.
      </p>
    </div>
  )
}