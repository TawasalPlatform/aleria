"use client";

import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import _ from "lodash";

import { Agent, ChatMode, Completion } from "@/types/common";
import { nanoid } from "ai";
import { useChat } from "ai/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertCircle,
  ChevronRight,
  Dot,
  Info,
  Loader2,
  RefreshCcw,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  X,
} from "lucide-react";
import bg from "@/public/aleria.png";

import { cn } from "@/lib/utils";
import { useParams, useRouter } from "next/navigation";
import { del, setAgent } from "@/app/actions";
import { Alert, AlertTitle } from "../ui/alert";
import { useEffect, useRef, useState } from "react";
import MultiFileUpload from "../chat-knowledge-upload";
import { uploadKnowledge } from "@/lib/uploadFile";

interface ChatProps {
  agent?: Agent;
  preview?: boolean;
}

async function queryWithSystemPrompt(systemPrompt: string, prompt: string) {
  const queryBody = {
    system_prompt: systemPrompt,
    prompt,
  };

  const queryResponse = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/v1/completions`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(queryBody),
    }
  );

  const queryData = (await queryResponse.json()) as Completion;
  return queryData.choices[0].message.content.replace(/[^a-zA-Z ]/g, "");
}

const sPromptMakeWebQuery = `you are a formatter. Respond briefly in one short, complete sentence formatted as a Google search query. Provide only the first response if multiple are available. Your answer should be a ready-to-use search query. Format the user's question for a web search engine: `;
const sPromptSummarizer = `you are NOT ai assistant. you are formatter. answer brief. format provided raw output based on user input. output: `;

export default function Chat({ agent, preview }: ChatProps) {
  const { id, mode } = useParams<{ id: string; mode: ChatMode }>();

  const router = useRouter();

  const [isBottom, setIsBottom] = useState(false);
  const [webLoadingState, setWebIsloading] = useState<
    null | "thinking" | "query" | "summarizing"
  >(null);
  const [webQuery, setWebQuery] = useState("");
  const [webContent, setWebContent] = useState("");

  const {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    isLoading,
    setMessages,
    error,
    reload,
  } = useChat({
    body: { agent, mode, webContent },
    api: "/api/chat",
    initialMessages: agent?.history,
  });

  useEffect(() => {
    console.log("AGENT", agent);
  }, [agent]);

  const divRef = useRef<HTMLDivElement>(null);

  async function getWebContext(input: string) {
    setWebIsloading("thinking");

    const query = await queryWithSystemPrompt(
      sPromptMakeWebQuery + input + ". Formatted query:\n",
      input
    );

    setWebIsloading("query");
    setWebQuery(query);

    const searchResponse = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/v1/search?query=${query}&limit=1`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      }
    );

    const search = await searchResponse.json();

    console.log(search);
    const searchStripped = search
      .map((s: any) =>
        s.content.replace(/\n/g, " ").split(" ").slice(0, 200).join(" ")
      )
      .join(" ");

    // setWebIsloading("summarizing");

    // const webContentSummarized = await queryWithSystemPrompt(
    //   sPromptSummarizer + searchStripped,
    //   input
    // );

    setWebContent(searchStripped);
    setWebIsloading(null);

    setWebQuery("");
  }

  useEffect(() => {
    const handleScroll = () => {
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;
      const scrollTop =
        window.scrollY ||
        window.pageYOffset ||
        document.body.scrollTop + (document.documentElement.scrollTop || 0);

      // Check if the user has scrolled to the bottom
      if (windowHeight + scrollTop >= documentHeight - 10) {
        setIsBottom(true);
      } else {
        setIsBottom(false);
      }
    };

    // Attach the event listener when the component mounts
    window.addEventListener("scroll", handleScroll);

    // Clean up the event listener when the component unmounts
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const debouncedScrollToBottom = _.debounce(() => {
    if (isLoading && isBottom) {
      window.scrollTo({
        top: document.documentElement.scrollHeight,
        behavior: "smooth",
      });
    }
  }, 0);

  useEffect(() => {
    debouncedScrollToBottom();
  }, [messages]);

  const userCn =
    "ml-auto bg-primary text-green-900 dark:text-primary-foreground";

  async function onDelete() {
    if (confirm("Do you really want to delete?")) {
      await del(id);
      router.push("/");
    }
  }

  async function onClear() {
    if (confirm("Do you really want to clear?")) {
      setMessages([]);
      if (agent) {
        await setAgent(id, {
          ...agent,
          history: [],
        });
      }
    }
  }

  // function like({ index, ...message }: any) {
  //   const prevMessage = messages[index - 1];
  //   const sample = `User: ${prevMessage.content}. Correct answer: ${message.content}`;

  //   const file = new File(
  //     [sample],
  //     `rhlf-${nanoid()}-${prevMessage.content}.txt`,
  //     { type: "text/plain" }
  //   );

  //   agent && uploadKnowledge(file, agent);
  // }

  return (
    <div
      className={cn(
        "h-full w-full flex flex-col justify-between bg-no-repeat bg-center transition-all"
      )}
      style={{
        backgroundImage: messages.length < 1 ? `url(${bg.src})` : "none",
        backgroundSize: 300,
      }}
    >
      <div>
        <div className="sticky z-10 top-0 p-4 backdrop-blur-md">
          <div className="flex justify-between">
            <div className="flex flex-col gap-2">
              <div className="flex items-center">
                <h1 className="text-3xl font-bold">{agent?.name}</h1>
                {mode === "knowledge" && agent && (
                  <div className="flex flex-col gap-2 ml-2">
                    <p className="ml-2 mt-1 text-xs text-muted-foreground flex">
                      <Info className="mr-1" size={16} />{" "}
                      {_.uniqBy(agent?.knowledge, "name").length} docs
                    </p>
                  </div>
                )}
              </div>
              {!preview && (
                <Tabs
                  onValueChange={(mode) => router.push(`/chat/${id}/${mode}`)}
                  defaultValue={mode}
                >
                  <TabsList>
                    <TabsTrigger value="knowledge">Knowledge</TabsTrigger>
                    <TabsTrigger value="web">Web</TabsTrigger>
                  </TabsList>
                </Tabs>
              )}
            </div>
            <div>
              {error && (
                <Button
                  disabled={isLoading}
                  size="sm"
                  variant="outline"
                  className="text-muted-foreground mr-2"
                  onClick={() => reload()}
                >
                  <RefreshCcw size={16} className="mr-1" />
                  Reload
                </Button>
              )}
              {messages.length > 0 && (
                <Button
                  disabled={isLoading}
                  size="sm"
                  variant="ghost"
                  className="text-muted-foreground mr-2"
                  onClick={onClear}
                >
                  <X size={16} className="mr-1" />
                  Clear Chat
                </Button>
              )}
              {!preview && (
                <Button
                  disabled={isLoading}
                  size="sm"
                  variant="ghost"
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
            {agent?.instructions}
          </p>
          {messages.length > 0 && preview && (
            <Alert className="flex mt-2 gap-2 max-w-fit" variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle className="p-0 m-0">
                Knowledge files can be used after saving. Don't forget to save.
              </AlertTitle>
            </Alert>
          )}
        </div>

        <div className="space-y-2 p-4">
          {messages.map((m) => (
            <div ref={divRef} key={m.id}>
              <Markdown
                remarkPlugins={[remarkGfm]}
                className={cn(
                  "flex w-max flex-col rounded-lg px-3 py-2 text-sm bg-muted max-w-[75%] prose prose-slate prose-sm dark:prose-invert",
                  m.role === "user" && userCn
                )}
              >
                {m.content}
              </Markdown>

              {/* {m.role === "assistant" && (
                <div className="flex gap-2 text-muted-foreground mt-3 ml-3">
                  <button>
                    <ThumbsDown size={14} />
                  </button>
                  <button
                    className="-mt-2 text-muted-foreground"
                    onClick={() => like({ ...m, index: index })}
                  >
                    <ThumbsUp size={14} />
                  </button>

                  {mode === "web" && (
                    <p className="text-xs -mt-1">
                      press like to update agent knowledge with this web
                      response
                    </p>
                  )}
                </div>
              )} */}
            </div>
          ))}
          {isLoading && (
            <div className="flex">
              <Dot className="animate-pulse" />
              <Dot className="animate-pulse" />
              <Dot className="animate-pulse" />
            </div>
          )}
          {webLoadingState && (
            <div className="flex gap-2 mt-4 ml-2 text-muted-foreground text-sm items-center">
              <Loader2 className="text-primary animate-spin" size={16} />
              {webLoadingState === "thinking" && <>thinking...</>}
              {webLoadingState === "query" && <>searching '{webQuery}'...</>}
              {webLoadingState === "summarizing" && <>summarizing results...</>}
            </div>
          )}
        </div>
      </div>
      <div className="px-4 pt-3 pb-3 bg-card sticky bottom-0">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (mode === "web") {
              await getWebContext(input);
            }
            handleSubmit(e);
          }}
          className="min-w-[30rem] flex items-center"
        >
          {!preview && agent && <MultiFileUpload hidden agent={agent} />}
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
  );
}
