import { cn } from "@/lib/utils";
import { AudioWaveform, Pencil } from "lucide-react";
import { Dispatch, ReactNode, SetStateAction } from "react";
import Markdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";

import { CodeBlock, Pre } from "@/components/chat/code-block";
import { MessageEdit } from "@/components/chat/message-edit";

import { Model } from "@/components/chat/index";
import { extractChinese } from "@/lib/extractChinese";
import { extractResponseWithoutActions } from "@/lib/extractJsonFields";
import { Agent } from "@/types/common";
import { Message as MessageType } from "@aleria/db";
import { useSession } from "next-auth/react";

const messageCn =
  "prose prose-slate dark:prose-invert rounded-3xl px-3 py-2 bg-muted/50";

const userCn =
  "bg-primary text-green-900 dark:text-primary-foreground whitespace-pre-wrap";

export const MessageBox = ({
  children,
  role,
  className,
  email,
}: {
  role: string;
  children: ReactNode;
  className?: string | undefined;
  email?: string | undefined;
}) => {
  return (
    <>
      <div className={cn("flex flex-col w-full")}>
        <div className={cn(messageCn, role === "user" && userCn, className)}>
          {children}
        </div>
      </div>
      {email && (
        <p className="text-xs text-muted-foreground/50 rounded-full px-3 pt-1">
          {email}
        </p>
      )}
    </>
  );
};

type Props = {
  id?: string;
  content: string;
  role: string;
  isEditing: boolean;
  isLoading: boolean;
  index: number;
  editedMsgIndex: number;
  messages: MessageType[];
  agent: Agent;
  userId?: string | null;
  user?: { email: string } | null;
  setIsEditing: Dispatch<SetStateAction<boolean>>;
  startEdit: (message: string, index: number) => void;
  isVoiceActivated: boolean;
  className?: string;
  model: Model;
};

export const Message = ({
  id,
  content,
  role,
  isLoading,
  isEditing,
  index,
  editedMsgIndex,
  messages,
  agent,
  setIsEditing,
  startEdit,
  isVoiceActivated,
  className,
  userId,
  user,
  model,
}: Props) => {
  const { data } = useSession();
  const contentWithoutActions = extractResponseWithoutActions(content).trim();
  const contentWithoutChinese = extractChinese(contentWithoutActions);

  const showEditingMsg =
    isEditing &&
    index === editedMsgIndex &&
    role === "user" &&
    userId === data?.user?.id;
  const showEditBtn = role === "user" && userId === data?.user?.id;
  const isLatest = index === messages.length - 1 && role === "assistant";

  return (
    <div className="flex flex-col">
      {showEditingMsg ? (
        <MessageEdit
          id={id}
          content={content}
          setIsEditing={setIsEditing}
          agent={agent}
          model={model}
        />
      ) : (
        <div
          className={cn(
            "flex align-top items-end",
            role === "user" && userId === data?.user?.id
              ? "ml-auto items-center align-middle"
              : "mr-auto",
          )}
        >
          {showEditBtn && (
            <button
              className="mr-2 text-muted-foreground/40 hover:text-muted-foreground transition-colors"
              onClick={() => startEdit(content, index)}
            >
              <Pencil size={16} />
            </button>
          )}

          <div className="w-full">
            {contentWithoutChinese.length > 0 && (
              <MessageBox
                role={role}
                className={className}
                email={
                  role === "user" && userId !== data?.user?.id
                    ? user?.email
                    : undefined
                }
              >
                {role === "user" ? (
                  decodeURI(content)
                ) : (
                  <Markdown
                    key={index}
                    remarkPlugins={[remarkGfm, remarkMath]}
                    rehypePlugins={[rehypeKatex]}
                    components={{
                      pre: Pre,
                      code: CodeBlock,
                      img: (props) => {
                        return (
                          <img
                            {...props}
                            className="rounded-2xl not-prose my-1"
                          />
                        );
                      },
                    }}
                  >
                    {contentWithoutChinese}
                  </Markdown>
                )}
              </MessageBox>
            )}
            {isLatest && (
              <div className="flex ml-3 mt-1 items-center align-middle text-xs text-muted-foreground/40">
                {!isVoiceActivated && !isLoading && (
                  <>
                    Activate <AudioWaveform size={10} className="mx-1" />
                    Voice and Aleria will speak to you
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
