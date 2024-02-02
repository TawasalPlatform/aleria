import { UpdateChatKnowledge } from "@/components/update-chat-knowledge";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Check, ChevronRight, Loader2, Pencil, XCircle } from "lucide-react";
import { Agent } from "@/types/common";
import { ChangeEvent, ChangeEventHandler, Dispatch, FormEvent, SetStateAction, useState } from "react";
import { ChatRequestOptions, Message } from "ai";
import { setAgent } from "@/app/actions";
import { Alert } from "@/components/Chat/Alert";

interface ChatSendForm {
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  agent: Agent;
  preview: boolean | undefined;
  inputValue: string;
  isLoading: boolean;
  onChange: ChangeEventHandler<HTMLTextAreaElement> | undefined;
  isEditing: boolean;
  editedMessage: string;
  setIsEditing: Dispatch<SetStateAction<boolean>>;
  setMessages: (messages: Message[]) => void;
  reload: (chatRequestOptions?: ChatRequestOptions) => Promise<string | null | undefined>;
  index: number;
  messages: Message[];
  onClear: () => void;
}

export default function ChatSendForm(props: ChatSendForm) {
  const {
    onSubmit,
    inputValue,
    editedMessage,
    setIsEditing,
    isEditing,
    index,
    onClear,
    messages,
    setMessages,
    agent,
    preview,
    isLoading,
    reload,
    onChange
  } = props
  const [editedContent, setEditedContent] = useState<string>('');

  const onFocus = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const msgLength = e.target.value.length
    e.target.setSelectionRange(msgLength, msgLength);
  }

  const onEdit = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setEditedContent(e.target.value);
  };

  const { history } = agent;

  const handleSaveEdited = async () => {
    if (editedContent !== editedMessage) {
      const formattedHistory: Message[] = history.map((msg, i) => {
        if (i === index) {
          return { ...msg, content: editedContent };
        }
        return msg;
      });
      if (formattedHistory && index != agent?.history.length - 1) {
        formattedHistory.splice(index + 1, 1);
      }

      setMessages(formattedHistory);

      if (agent && editedMessage) {
        try {
          await setAgent(agent.id, {
            ...agent,
            history: formattedHistory,
          });
          setIsEditing(false);
          await reload();
        } catch (err) {
          console.log("error occured while setting new history: ", err);
          throw err;
        }
      }
    }
    setIsEditing(false);
  };

  return (
    <div className="w-full p-[1%] bg-card sticky bottom-0">
      {/* btw probably markup is bad, tested on macbook only, try to fix? */}
      {messages?.length > 5 && (
        <div className="bg-destructive text-destructive-foreground text-sm px-4 py-2 -mt-10 -mx-2 mb-2">
          Action Model is small and becoming crazy on 5+ messages.{" "}
          <Alert
            btn={
              <Button
                variant="link"
                className="p-0 m-0 underline underline-offset-4 rounded-none text-inherit h-auto"
              >
                Clear chat
              </Button>
            }
            title={'Do you really want to clear chat?'}
            onAccept={onClear}
          />
          {" "}for more stable results.
        </div>
      )}
      {isEditing && (
        <div className="py-2 flex gap-2 items-center">
          <div className="flex border-r-[accent] border-r-2 border-solid pr-2">
            <Pencil size={20} />
          </div>
          <div className="flex items-center justify-between w-full">
            <div className="flex max-h-[55px] overflow-scroll">
              {editedMessage}
            </div>
            <div>
              <XCircle size={20} onClick={() => setIsEditing(false)} />
            </div>
          </div>
        </div>
      )}
      {isEditing ? (
        <div className="w-full flex items-center">
          {!preview && agent && <UpdateChatKnowledge hidden agent={agent} />}
          <Textarea
            className="text-md min-h-[44px]"
            onChange={e => onEdit(e)}
            onFocus={e => onFocus(e)}
            autoFocus
            rows={1}
          >
            {editedMessage}
          </Textarea>
          <div className="flex pl-2">
            <Check size={20} onClick={handleSaveEdited} />
          </div>
        </div>
      ) : (
        <>
          <form onSubmit={onSubmit} className="w-full flex items-center">
            {!preview && agent && <UpdateChatKnowledge hidden agent={agent} />}
            <Textarea
              placeholder="Message…"
              value={isEditing ? editedMessage : inputValue}
              onChange={onChange}
              rows={1}
              className="text-md min-h-[44px]"
            />
            <Button type="submit" className="ml-4" disabled={isLoading || isEditing}>
              {isLoading ? (
                <Loader2 className="animate-spin" />
              ) : (
                <>
                  Send <ChevronRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </form>
          <p className="text-xs text-destructive mt-2 ml-10 whitespace-nowrap">
            Can be inaccurate, wrong, messy. Proceed with caution. Action Model is
            very alpha software.
          </p>
        </>
      )}
    </div>
  );
}
