"use client"

import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ChevronRight, Loader2 } from "lucide-react";
import { SlideNavigation } from "@/components/Slide/SlideNavigation";
import { UpdateChatKnowledge } from "@/components/update-chat-knowledge";
import { useChat } from "ai/react";
import { FormEvent } from "react";
import { Agent } from "@/types/common";

interface MainPage {
  agent: Agent;
}

export function MainPage({ agent }: MainPage) {
  const { history, id } = agent || {};

  const {
    input,
    messages,
    handleInputChange,
    handleSubmit,
    isLoading,
  } = useChat({
    body: { agent },
    api: "/api/chat",
    initialMessages: history
  });

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: "smooth",
    });

    handleSubmit(e);
  }

  return (
    <div className="flex flex-col gap-9 w-3/4">
      <form onSubmit={onSubmit} className="w-3/4 flex items-center self-center">
        {/*<UpdateChatKnowledge />*/}
        <Textarea
          placeholder="Message…"
          rows={1}
          className="text-md min-h-[44px]"
          value={input}
          onChange={handleInputChange}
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
      <p className="text-xs text-destructive mt-2 ml-10 whitespace-nowrap self-center">
        Can be inaccurate, wrong, messy. Proceed with caution. Action Model is
        very alpha software.
      </p>
      <SlideNavigation messages={messages} id={id} />
    </div>
  );
}