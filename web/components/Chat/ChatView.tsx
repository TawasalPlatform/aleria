import { Message, nanoid } from "ai";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";
import { FileText, Loader2, Search } from "lucide-react";
import { extractJsonFields } from "@/lib/extractJsonFields";
import { ChatLoadingState } from './ChatLoadingState'

interface ChatView {
  messages: Message[]
  isLoading: boolean
}

export default function ChatView({ messages, isLoading }: ChatView) {
  const userCn = "ml-auto bg-primary text-green-900 dark:text-primary-foreground";

  return (
    <div className="space-y-2 p-4">
      {messages.map(({ role, content, source }: any, index) => (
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

          <p className="ml-2 mt-1 text-muted-foreground flex items-center text-center text-xs gap-1">
            {source === "web" && (
              <>
                <Search size={14} /> from web
              </>
            )}
            {source === "knowledge" && (
              <>
                <FileText size={14} /> from documents
              </>
            )}
          </p>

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
      ))}
      {isLoading && (
        <div className="flex">
          <Loader2 className="animate-spin text-primary" />
        </div>
      )}
    </div>
  )
}