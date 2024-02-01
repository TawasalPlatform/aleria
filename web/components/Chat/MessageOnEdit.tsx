import { Textarea } from "@/components/ui/textarea";
import { SaveIcon, X } from "lucide-react";
import { ChangeEvent, Dispatch, RefObject, SetStateAction, useRef, useState } from "react";
import { setAgent } from "@/app/actions";
import { Agent } from "@/types/common";
import { ChatRequestOptions, Message } from "ai";

interface MessageOnEdit {
  message: string;
  setIsEditing: Dispatch<SetStateAction<boolean>>;
  agent: Agent;
  index: number
  reload: (chatRequestOptions?: ChatRequestOptions) => Promise<string | null | undefined>;
  setMessages: (messages: Message[]) => void;
}

export const MessageOnEdit = ({ message, setIsEditing, setMessages, index, reload, agent }: MessageOnEdit) => {
  const [editedMessage, setEditedMessage] = useState<string>(message);

  const handleSaveEdited = async () => {
    if(editedMessage !== message) {
      const formattedHistory: Message[] = agent?.history.map((msg, i) => {
        if (i === index) {
          return { role: "user", content: editedMessage };
        }
        return msg;
      })
      if (formattedHistory && index != agent?.history.length - 1) {
        formattedHistory.splice(index + 1, 1);
      }

      setMessages(formattedHistory);

      if (agent && message) {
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

  const onFocus = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const msgLength = e.target.value.length
    e.target.setSelectionRange(msgLength, msgLength);
  }

  const onEdit = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setEditedMessage(e.target.value);
  };

  return(
    <>
      <div className="flex">
        <Textarea
          className="flex w-[30%] flex-col rounded-lg px-3 text-sm ml-auto bg-primary text-green-900 dark:text-primary-foreground"
          key={message}
          onChange={e => onEdit(e)}
          onFocus={e => onFocus(e)}
          autoFocus
        >
          {editedMessage}
        </Textarea>
        <div className="flex flex-col gap-2">
          <X size={20} onClick={() => setIsEditing(false)} className="text-[red]" />
          <SaveIcon size={20} onClick={handleSaveEdited} />
        </div>
      </div>
    </>
  )
}