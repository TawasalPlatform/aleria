import { cn } from "@/lib/utils";
import { ChatRequestOptions, Message as MessageType } from "ai";
import { AudioWaveform, Pencil, RefreshCcw } from "lucide-react";
import { Dispatch, ReactNode, SetStateAction } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { CodeBlock } from "@/components/chat/code-block";
import { MessageEdit } from "@/components/chat/message-edit";
import { Tools } from "@/components/chat/tools";

import {
  extractResponseWithoutTools,
  extractTools,
} from "@/lib/extractJsonFields";
import { Agent } from "@/types/common";

const messageCn =
  "flex flex-col prose prose-slate dark:prose-invert rounded-lg px-3 py-2 bg-muted";

const userCn = "bg-primary text-green-900 dark:text-primary-foreground";

export const MessageBox = (props: { role: string; children: ReactNode }) => {
  return (
    <div
      className={cn(
        "flex flex-col max-w-full",
        props.role === "user" ? "ml-auto whitespace-pre-wrap" : "mr-auto",
      )}
    >
      <div className={cn(messageCn, props.role === "user" && userCn)}>
        {props.children}
      </div>
    </div>
  );
};

type Props = {
  content: string;
  role: string;
  isEditing: boolean;
  isLoading: boolean;
  index: number;
  editedMsgIndex: number;
  setMessages: (messages: MessageType[]) => void;
  reload: (
    chatRequestOptions?: ChatRequestOptions,
  ) => Promise<string | null | undefined>;
  messages: MessageType[];
  agent: Agent;
  setIsEditing: Dispatch<SetStateAction<boolean>>;
  startEdit: (message: string, index: number) => void;
  isVoiceActivated: boolean;
};

export const Message = ({
  content,
  role,
  isLoading,
  isEditing,
  index,
  editedMsgIndex,
  setMessages,
  reload,
  messages,
  agent,
  setIsEditing,
  startEdit,
  isVoiceActivated,
}: Props) => {
  const tools = extractTools(content);

  return (
    <div className="flex flex-col">
      {isEditing && index === editedMsgIndex && role === "user" ? (
        <MessageEdit
          setMessages={setMessages}
          message={content}
          setIsEditing={setIsEditing}
          agent={agent}
          index={index}
          reload={reload}
          messages={messages}
        />
      ) : (
        <div
          className={cn(
            "flex align-top items-end",
            role === "user" && "ml-auto items-center align-middle",
          )}
        >
          {role === "user" && (
            <button
              className="mr-2 text-muted-foreground/40 hover:text-muted-foreground transition-colors"
              onClick={() =>
                startEdit(messages[messages.length - 2].content, index)
              }
            >
              <Pencil size={16} />
            </button>
          )}

          <div>
            <Tools tools={tools} agent={agent} />
            {/* {role === "assistant" && (
              <AudioPlay content={content} key={index} />
            )} */}

            <MessageBox role={role}>
              {role === "user" ? (
                content
              ) : (
                <Markdown
                  key={index}
                  remarkPlugins={[remarkGfm]}
                  components={{
                    pre: CodeBlock,
                  }}
                >
                  {extractResponseWithoutTools(content)}
                </Markdown>
              )}
            </MessageBox>
            {index === messages.length - 1 && role === "assistant" && (
              <div className="flex ml-3 mt-2 items-center align-middle text-xs text-muted-foreground/40">
                {!isLoading && !isEditing && (
                  <button
                    className="hover:text-muted-foreground transition-colors"
                    onClick={() => reload()}
                  >
                    <RefreshCcw size={16} className="mr-2" />
                  </button>
                )}
                {!isVoiceActivated && !isLoading && (
                  <>
                    Activate <AudioWaveform size={10} className="mx-1" /> Voice
                    and Aleria will speak to you
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
