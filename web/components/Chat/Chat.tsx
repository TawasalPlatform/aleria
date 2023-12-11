"use client";

import { Config } from "@/types/common";
import { useChat } from "ai/react";
import { Button } from "../ui/button";
import { ChevronUp } from "lucide-react";
import { Input } from "../ui/input";

interface ChatProps {
  config?: Config;
}

export default function Chat({ config }: ChatProps) {
  const { messages, input, handleInputChange, handleSubmit } = useChat({
    body: config,
    api: "/api/llama2",
  });

  return (
    <div className="flex flex-col w-full max-w-md mx-auto stretch h-full">
      <div>
        {messages.map((message) => (
          <div
            key={message.id}
            className="whitespace-pre-wrap"
            style={{ color: message.role === "user" ? "black" : "green" }}
          >
            <strong>{`${message.role}: `}</strong>
            {message.content}
            <br />
            <br />
          </div>
        ))}
      </div>

      <div className="fixed w-[400px] bottom-0 p-4">
        <form onSubmit={handleSubmit}>
          <div className="flex items-center">
            <Input
              type="text"
              placeholder="Message…"
              value={input}
              onChange={handleInputChange}
            />
            <Button size="icon" type="submit" className="absolute right-0">
              <ChevronUp className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
