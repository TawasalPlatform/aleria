"use client";
import { pdfjs } from "react-pdf";
import { Document, Page } from "react-pdf";
import { useResizeObserver } from "@wojtekmaj/react-hooks";

import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

import _ from "lodash";

import { useState, useCallback, FormEvent, useEffect } from "react";
import { Message, nanoid } from "ai";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";
import { extractJsonFields, getJsons } from "@/lib/extractJsonFields";
import { ChatLoadingState } from "./ChatLoadingState";
import ChatSendForm from "./ChatSendForm";
import useChatAutoScroll from "./useChatAutoScroll";
import bg from "@/public/aleria.png";
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@/components/ui/resizable";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.js",
  import.meta.url
).toString();

interface ChatView {
  messages: Message[];
  isLoading: boolean;
  input: any;
  handleInputChange: any;
  handleSubmit: any;
  agent: any;
  preview: any;
}

const resizeObserverOptions = {};

const maxWidth = 800;

export default function ChatView({
  messages,
  isLoading,
  input,
  handleInputChange,
  handleSubmit,
  agent,
  preview,
}: ChatView) {
  const [containerRef, setContainerRef] = useState<HTMLElement | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>();

  const [pdfs, setPdfs] = useState();

  const onResize = useCallback<ResizeObserverCallback>((entries) => {
    const [entry] = entries;

    if (entry) {
      setContainerWidth(entry.contentRect.width);
    }
  }, []);

  useResizeObserver(containerRef, resizeObserverOptions, onResize);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: "smooth",
    });

    handleSubmit(e);
  }

  useChatAutoScroll(isLoading, messages);

  const userCn =
    "ml-auto bg-primary text-green-900 dark:text-primary-foreground";

  // const pageWidth = containerWidth
  //   ? Math.min(containerWidth, maxWidth)
  //   : maxWidth;

  // const docIdsToFilenames = _.keyBy(agent.knowledge, "doc_id");

  // console.log(docIdsToFilenames);

  return (
    <ResizablePanelGroup direction="horizontal">
      <div className="flex gap-4 justify-between px-4 max-h-screen">
        <ResizablePanel
          className="min-w-[45rem] max-w-[45rem] relative space-y-2 w-1/2 pb-32 bg-no-repeat bg-center overflow-scroll top-0 left-0"
          defaultSize={30}
          minSize={60}
        >
          <div
            style={{
              backgroundImage: messages.length < 1 ? `url(${bg.src})` : "none",
              backgroundSize: 300,
            }}
          >
            {messages.map(({ role, content }: any) => {
              // const jsonFields = getJsons(content);

              // useEffect(
              //   function () {
              //     jsonFields?.forEach((fn: any) => {
              //       if (fn.name === "retrieve_result") {
              //         setFilenames();
              //       }
              //     });
              //   },
              //   [jsonFields]
              // );

              return (
                <div key={nanoid()}>
                  <Markdown
                    remarkPlugins={[remarkGfm]}
                    components={{ h4: ChatLoadingState }}
                    className={cn(
                      "flex w-max flex-col rounded-lg px-3 py-2 text-sm bg-muted max-w-[75%] prose prose-slate prose-sm dark:prose-invert",
                      role === "user" && userCn
                    )}
                  >
                    {extractJsonFields(content)}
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
                          press like to update knowledge with this web
                          response
                        </p>
                      )}
                    </div>
                  )} */}
                </div>
              );
            })}
            {isLoading && (
              <div className="flex">
                <Loader2 className="animate-spin text-primary" />
              </div>
            )}
          </div>
          <ChatSendForm
            onSubmit={onSubmit}
            inputValue={input}
            onChange={handleInputChange}
            agent={agent}
            preview={preview}
            isLoading={isLoading}
          />
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel
          className="flex bg-muted/50 h-screen p-2 overflow-scroll items-center"
          defaultSize={15}
          minSize={0}
        >
          <div className="flex" ref={setContainerRef}>
            <h1 className="text-2xl text-muted-foreground text-center">
              pdf viewer will be here in the next update
            </h1>
            {/* <Document file="/JCDecaux for Tawasal - Dubai International Airport.pdf">
              <Page pageNumber={1} width={pageWidth} />
              <hr className="my-2" />
              <Page pageNumber={2} width={pageWidth} />
              <hr className="my-2" />
              <Page pageNumber={3} width={pageWidth} />
              <hr className="my-2" />
              <Page pageNumber={4} width={pageWidth} />
              <hr className="my-2" />
              <Page pageNumber={5} width={pageWidth} />
            </Document> */}
          </div>
        </ResizablePanel>
      </div>
    </ResizablePanelGroup>
  );
}
