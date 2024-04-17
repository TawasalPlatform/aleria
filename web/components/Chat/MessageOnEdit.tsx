import { updateMessages } from "@/app/actions";
import { Textarea } from "@/components/ui/textarea";
import logger from "@/lib/logger";
import { Agent } from "@/types/common";
import { ChatRequestOptions, Message } from "ai";
import { Check, X } from "lucide-react";
import { ChangeEvent, Dispatch, SetStateAction, useState } from "react";

interface MessageOnEdit {
  message: string;
  setIsEditing: Dispatch<SetStateAction<boolean>>;
  agent: Agent;
  messages: Message[];
  index: number;
  reload: (
    chatRequestOptions?: ChatRequestOptions,
  ) => Promise<string | null | undefined>;
  setMessages: (messages: Message[]) => void;
}

export const MessageOnEdit = ({
  message,
  setIsEditing,
  setMessages,
  index,
  reload,
  agent,
  messages,
}: MessageOnEdit) => {
  const [editedMessage, setEditedMessage] = useState<string>(message);

  const handleSaveEdited = async () => {
    if (editedMessage !== message && editedMessage.length > 0) {
      const formattedHistory: Message[] = messages.map((msg, i) => {
        if (i === index) {
          return { id: msg.id, role: "user", content: editedMessage };
        }
        return msg;
      });
      if (formattedHistory && messages && index != messages.length - 1) {
        formattedHistory.splice(index + 1);
      }

      setMessages(formattedHistory);

      if (agent && message) {
        try {
          await updateMessages(agent.id, formattedHistory);
          setIsEditing(false);
          await reload();
        } catch (error) {
          logger.error("error occured while setting new history: ", { error });
          throw error;
        }
      }
    }
    setIsEditing(false);
  };

  const onFocus = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const msgLength = e.target.value.length;
    e.target.setSelectionRange(msgLength, msgLength);
  };

  const onEdit = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setEditedMessage(e.target.value);
  };

  return (
    <>
      <div className="flex mr-4">
        <Textarea
          className="flex w-[50%] flex-col rounded-lg px-3 text-sm ml-auto bg-primary dark:text-primary-foreground min-h-[100px]"
          key={message}
          rows={1}
          onChange={(e) => onEdit(e)}
          onFocus={(e) => onFocus(e)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              // @ts-expect-error idk
              handleSaveEdited(e);
            }
          }}
          autoFocus
        >
          {editedMessage}
        </Textarea>
        <div className="flex flex-col gap-2">
          <X size={20} onClick={() => setIsEditing(false)} />
          <Check size={20} onClick={handleSaveEdited} />
        </div>
      </div>
    </>
  );
};
