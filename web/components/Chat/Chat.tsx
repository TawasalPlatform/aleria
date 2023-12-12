"use client";

import { Config } from "@/types/common";
import { useChat } from "ai/react";
import { Button } from "../ui/button";
import { ChevronRight } from "lucide-react";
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
    <div className="relative">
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
      </div>

      <div className="fixed bottom-0 p-4 left-0 right-0">
        <form onSubmit={handleSubmit} className="w-7/12 flex items-center">
          <Input
            type="text"
            placeholder="Message…"
            value={input}
            onChange={handleInputChange}
            className="text-md"
          />
          <Button type="submit" className="ml-4">
            Send <ChevronRight className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
