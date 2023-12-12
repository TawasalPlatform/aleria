"use client";

import { Config } from "@/types/common";
import { useChat } from "ai/react";
import { Button } from "../ui/button";
import {
  AlertCircle,
  ChevronRight,
  Dot,
  Loader2,
  Trash2,
  X,
} from "lucide-react";
import { Input } from "../ui/input";
import { cn } from "@/lib/utils";

import Image from "next/image";

import logo from "@/app/logo.png";
import { useParams, useRouter } from "next/navigation";
import { del } from "@/app/actions";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";

interface ChatProps {
  config?: Config;
  preview?: boolean;
}

export default function Chat({ config, preview }: ChatProps) {
  const {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    isLoading,
    setMessages,
  } = useChat({
    body: config,
    api: "/api/chat",
  });

  const userCn = "ml-auto bg-primary text-green dark:text-primary-foreground";

  const { id } = useParams<{ id: string }>();

  const router = useRouter();

  async function onDelete() {
    if (confirm("Do you really want to delete?")) {
      await del(id);
      router.push("/");
    }
  }

  function onClear() {
    if (confirm("Do you really want to clear?")) {
      setMessages([]);
    }
  }

  return (
    <>
      <div className="flex justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold">{config?.name}</h1>
          {messages.length > 1 && (
            <Alert className="flex gap-2">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle className="p-0 m-0">
                Don't forget to save your agent!
              </AlertTitle>
            </Alert>
          )}
        </div>
        <div className="flex">
          <Button
            disabled={isLoading}
            size="sm"
            variant="outline"
            className="text-muted-foreground mr-2"
            onClick={onClear}
          >
            <X size={16} className="mr-1" />
            Clear Chat
          </Button>
          {!preview && (
            <Button
              disabled={isLoading}
              size="sm"
              variant="outline"
              className="text-muted-foreground"
              onClick={onDelete}
            >
              <Trash2 size={16} className="mr-1" />
              Delete Agent
            </Button>
          )}
        </div>
      </div>
      <p className="text-sm text-muted-foreground mt-4 whitespace-pre-wrap">
        {config?.instructions}
      </p>
      <div className="relative">
        <div className="space-y-4 pb-24 mt-6">
          {messages.length === 0 && (
            <Image
              src={logo}
              width={1024 / 6}
              height={768 / 6}
              alt="logo"
              className="text-center mx-auto mt-48"
            />
          )}
          {messages.map((m) => (
            <div
              key={m.content}
              className={cn(
                "flex w-max max-w-[40%] flex-col gap-2 rounded-lg px-3 py-2 text-sm bg-muted whitespace-pre-wrap",
                m.role === "user" && userCn
              )}
            >
              {m.content}
            </div>
          ))}
          {isLoading && (
            <div className="flex">
              <Dot className="animate-pulse" />
              <Dot className="animate-pulse" />
              <Dot className="animate-pulse" />
            </div>
          )}
        </div>

        <div className="fixed bottom-0 mx-auto px-4 pt-3 pb-3 ml-[20%] bg-card right-0 left-0">
          <form
            onSubmit={handleSubmit}
            className="min-w-[30rem] flex items-center"
          >
            <Input
              type="text"
              placeholder="Message…"
              value={input}
              onChange={handleInputChange}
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
      </div>
    </>
  );
}
