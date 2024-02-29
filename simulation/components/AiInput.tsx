"use client";

import { Agent } from "@/types/common";
import { Message, nanoid } from "ai";
import React, { useCallback, useState } from "react";
import { SendHorizontal, StarsIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useChat } from "ai/react";
import { Block, CityPlan } from "@/components/CityPlan";
import { getJsons } from "@/components/Editor/parser";

const useAI = (agent: Agent) => {
  const [loading, setLoading] = useState(false);
  const chat = useChat({
    body: { agent },
    api: "/api/chat",
    initialMessages: [],
    onResponse: () => {
      // кайф
    },
    onFinish: () => {
      setLoading(false);
    },
  });
  // console.log("usAI render", chat.messages);
  const send = async (input: string) => {
    setLoading(true);
    chat.setMessages([]);
    const response = await chat.append({
      id: nanoid(),
      content: input,
      role: "user",
    });
    console.log("sent", chat);
  };

  const lastMessage: Message | undefined =
    chat.messages[chat.messages.length - 1];

  return { loading, send, lastMessage, messages: chat.messages, setLoading };
};

export const AiInput = () => {
  const [plan, setPlan] = useState<Message[]>([
    {
      role: "user",
      content: "{ \"type\": \"system\", \"x1\": 0, \"y1\": 0, \"x2\": 0, \"y2\": 0 }"
    }
  ]);
  const chat = useAI({
    id: '3wWLNNL',
    description: "",
    history: plan,
    instructions: "",
    name: "",
    knowledge: [],
  });

  const [input, setInput] = useState("");
  const [focused, setFocused] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const loading = chat.loading;
  const setLoading = chat.setLoading;

  const performThink = useCallback(() => {
    setError(undefined);
    chat.send(input);
  }, [input]);


  if (chat?.lastMessage?.content && !loading) {
    if (plan.length <= 100) {
      console.log('last message: ', chat.lastMessage)
      plan.push(chat?.lastMessage)
      performThink()
    }
  }
  const blocks = plan.map((msg) => {
    return msg.content
  })

  return (
    <div className="flex flex-col items-center justify-center">
      {CityPlan(getJsons(blocks.join("\n")) as Block[])}
      <div className=" mt-1 left-0 right-0 bottom-0 absolute">
        <div className="flex flex-col items-center justify-center">
          {(loading) && (
            <div className="text-xs text-center mb-1 w-96 text-nowrap text-ring animate-pulse">
              🚀 {(loading ? "Computing..." : "")} 🚀
            </div>
          )}
          {error && (
            <div className="text-xs text-center mb-1 w-96 text-nowrap text-red-500 animate-pulse">
              {error}
            </div>
          )}
          <div
            onClick={(e) => e.stopPropagation()}
            className={`p-2 space-x-2 mb-0 rounded-sm bg-card border border-input shadow-xl flex items-center transition
          ${loading ? "animate-pulse" : ""}
          ${focused ? "scale-110 mb-2" : ""}
          `}
          >
            <StarsIcon className="text-primary mx-1" />
            <Button
              disabled={loading}
              onClick={() => {
                performThink();
              }}
            >
              {loading ? "..." :
                <div className="flex gap-2 items-center min-w-max">
                  Generate town
                  <SendHorizontal size={16} />
                </div>
              }
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
