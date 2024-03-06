import { UpdateChatKnowledge } from "@/components/update-chat-knowledge";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ChevronRight, Loader2 } from "lucide-react";
import { Agent } from "@/types/common";
import { ChangeEventHandler, FormEvent, useState } from "react";
import { Message } from "ai";
import { Alert } from "@/components/Chat/Alert";
import { cn } from "@/lib/utils";

interface ChatSendForm {
  className?: string;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  agent: Agent;
  preview: boolean | undefined;
  inputValue: string;
  isLoading: boolean;
  onChange: ChangeEventHandler<HTMLTextAreaElement> | undefined;
  isEditing: boolean;
  messages: Message[];
  onClear: () => void;
}

export default function ChatSendForm(props: ChatSendForm) {
  const [focus, setFocus] = useState<boolean>(false);
  const {
    onSubmit,
    inputValue,
    isEditing,
    agent,
    preview,
    isLoading,
    onChange,
  } = props;

  return (
    <div className={cn("w-full", props.className, !focus && "pb-safe")}>
      {!preview &&
				<div className="bg-amber-500 text-amber-900 text-sm pl-4 py-1">
					Be explicit in every message, small action model doesn't keep context
					well
				</div>
      }
      <>
        <form
          onSubmit={onSubmit}
          className="w-full flex pt-2 pb-7 md:pb-2 px-4 items-center"
        >
          {!preview && agent && <UpdateChatKnowledge hidden agent={agent} />}
          <Textarea
            onFocus={(e) => {
              setFocus(true);
            }}
            onBlur={(e) => {
              setFocus(false);
            }}
            placeholder={preview ? "Describe action" : "Message…"}
            value={inputValue}
            onChange={onChange}
            rows={1}
            className="text-md min-h-[44px]"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                // @ts-ignore
                onSubmit(e);
              }
            }}
          />
          <Button
            type="submit"
            className="ml-4"
            disabled={isLoading || isEditing}
          >
            {isLoading ? (
              <Loader2 className="animate-spin" />
            ) : (
              <>
                Send <ChevronRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </form>
      </>
    </div>
  );
}
