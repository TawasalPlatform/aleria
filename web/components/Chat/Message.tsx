import {
  extractResponseWithoutTools,
  extractTools,
} from "@/lib/extractJsonFields";
import { Dispatch, ReactNode, SetStateAction } from "react";
import { MessageOnEdit } from "./MessageOnEdit";
import { ChatRequestOptions, Message } from "ai";
import { cn } from "@/lib/utils";
import { Pencil, RefreshCcw } from "lucide-react";
import { RenderTools } from "./RenderTools";
import Markdown from "react-markdown";
import { CodeBlock } from "./CodeBlock";
import remarkGfm from "remark-gfm";
import { updateAgent } from "@/app/actions";
import { revalidatePath } from "next/cache";

const messageCn =
  "flex flex-col prose prose-slate dark:prose-invert rounded-lg px-3 py-2 bg-muted";

const userCn = "bg-primary text-green-900 dark:text-primary-foreground";

const MessageComp = ({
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
}: {
  content: string;
  role: string;
  isEditing: boolean;
  isLoading: boolean;
  index: number;
  editedMsgIndex: number;
  setMessages: (messages: Message[]) => void;
  reload: (
    chatRequestOptions?: ChatRequestOptions,
  ) => Promise<string | null | undefined>;
  messages: Message[];
  agent: any;
  setIsEditing: Dispatch<SetStateAction<boolean>>;
  startEdit: (message: string, index: number) => void;
}) => {

  const tools = extractTools(content);
  const { actions_prompt, id } = agent || {};

  const handleAddAction = async (action: string) => {
    try {
      await updateAgent(id, {
        ...agent,
        actions_prompt: actions_prompt + action
      });
    } catch(err) {
      console.log(err);
      throw err;
    }
    revalidatePath(`/agents/${id}/edit`)
  }

  return (
    <div className="flex flex-col w-full">
      {isEditing && index === editedMsgIndex && role === "user" ? (
        <MessageOnEdit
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
            <RenderTools tools={tools} />
            <MessageBox role={role}>
              {role === "user" ? (
                <div>
                  {content.split("\n").map((line) => (
                    <>
                      {line}
                      <br />
                    </>
                  ))}
                </div>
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
            {index === messages.length - 1 &&
              role === "assistant" &&
              !isLoading &&
              !isEditing && (
                <div className="flex gap-2 items-center">
                  <button
                    className="ml-3 mt-2 text-muted-foreground/40 hover:text-muted-foreground transition-colors"
                    onClick={() => reload()}
                  >
                    <RefreshCcw size={16} />
                  </button>
                  <button
                    className="ml-3 mt-2 text-muted-foreground/40 hover:text-muted-foreground transition-colors"
                    onClick={() => handleAddAction(content)}
                  >
                    Add to actions
                  </button>
                </div>
              )}
          </div>
        </div>
      )}
    </div>
  );
};
export default MessageComp;

export const MessageBox = (props: { role: string; children: ReactNode }) => {
  return (
    <div
      className={cn(
        "flex flex-col max-w-full",
        props.role === "user" ? "ml-auto" : "mr-auto",
      )}
    >
      <div className={cn(messageCn, props.role === "user" && userCn)}>
        {props.children}
      </div>
    </div>
  );
};
