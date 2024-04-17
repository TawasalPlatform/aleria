import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Message } from "ai";
import { ChevronRight, Loader2 } from "lucide-react";
import { ChangeEventHandler, FormEvent, useState } from "react";

interface SendForm {
  className?: string;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  preview: boolean | undefined;
  inputValue: string;
  isLoading: boolean;
  onChange: ChangeEventHandler<HTMLTextAreaElement> | undefined;
  isEditing: boolean;
  messages: Message[];
  onClear: () => void;
}

export default function ChatSendForm({
  onSubmit,
  inputValue,
  isEditing,
  isLoading,
  onChange,
  className,
}: SendForm) {
  const [focus, setFocus] = useState<boolean>(false);

  return (
    <div className={cn("w-full", className, !focus && "pb-safe")}>
      <form
        onSubmit={onSubmit}
        className="w-full flex pt-2 pb-7 md:pb-2 px-4 items-center relative"
      >
        <Textarea
          onFocus={() => {
            setFocus(true);
          }}
          onBlur={() => {
            setFocus(false);
          }}
          placeholder="Message…"
          value={inputValue}
          onChange={onChange}
          rows={1}
          className="text-md resize-none"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              onSubmit(e as unknown as FormEvent<HTMLFormElement>);
            }
          }}
        />
        <Button
          type="submit"
          size="icon"
          variant="secondary"
          className="absolute right-6 md:bottom-4 bottom-9"
          disabled={isLoading || isEditing}
        >
          {isLoading ? <Loader2 className="animate-spin" /> : <ChevronRight />}
        </Button>
      </form>
    </div>
  );
}
