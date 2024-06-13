import { cn } from "@/lib/utils";
import { AudioWaveform, Pencil, RefreshCcw } from "lucide-react";
import { Dispatch, ReactNode, SetStateAction } from "react";
import Markdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";

import { CodeBlock, Pre } from "@/components/chat/code-block";
import { MessageEdit } from "@/components/chat/message-edit";

import { Model } from "@/components/chat/index";
import { useSocket } from "@/lib/chat/socket";
import { extractChinese } from "@/lib/extractChinese";
import { extractResponseWithoutActions } from "@/lib/extractJsonFields";
import logger from "@/lib/logger";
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
      <div className={cn("flex w-full flex-col")}>
        <div className={cn(messageCn, role === "user" && userCn, className)}>
          {children}
        </div>
      </div>
      {email && (
        <p className="text-muted-foreground/50 rounded-full px-3 pt-1 text-xs">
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
  const socket = useSocket();
  const contentWithoutActions = extractResponseWithoutActions(content).trim();
  const contentWithoutChinese = extractChinese(contentWithoutActions);

  const showEditingMsg =
    isEditing &&
    index === editedMsgIndex &&
    role === "user" &&
    userId === data?.user?.id;
  const showEditBtn = role === "user" && userId === data?.user?.id;
  const isLatest = index === messages.length - 1 && role === "assistant";

  const reload = async () => {
    if (agent) {
      try {
        const payload = {
          agentId: agent.id,
          messageId: id,
          model: model,
        };
        socket.send?.("message:reload", payload);
      } catch (error) {
        logger.error("error occured while reloading last message: ", { error });
        throw error;
      }
    }
  };

  return (
    <div className="group flex flex-col">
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
            "flex items-end align-top",
            role === "user" && userId === data?.user?.id
              ? "ml-auto items-center align-middle"
              : "mr-auto",
          )}
        >
          {showEditBtn && (
            <button
              className="text-muted-foreground hover:text-card-foreground mr-2 hidden transition-colors group-hover:block"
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
                  content
                ) : (
                  <Markdown
                    key={index}
                    remarkPlugins={[
                      remarkGfm,
                      [remarkMath, { singleDollarTextMath: false }],
                    ]}
                    rehypePlugins={[
                      [rehypeKatex, { throwOnError: false, strict: "ignore" }],
                    ]}
                    components={{
                      pre: Pre,
                      code: CodeBlock,
                      img: (props) => {
                        return (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            alt="generated-image"
                            {...props}
                            className="not-prose my-1 rounded-2xl"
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
              <div className="text-muted-foreground/40 ml-3 mt-1 flex items-center align-middle text-xs">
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
