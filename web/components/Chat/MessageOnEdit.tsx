import { Textarea } from "@/components/ui/textarea";
import { SaveIcon, X } from "lucide-react";
import { ChangeEvent, Dispatch, SetStateAction, useState } from "react";
import { setAgent } from "@/app/actions";
import { Agent } from "@/types/common";
import { Message } from "ai";

export const MessageOnEdit = ({ message, setIsEditing, agent, index, reload, setMessages }: { message: string, setIsEditing: Dispatch<SetStateAction<boolean>>, agent: Agent, index: number, reload: any, setMessages: (messages: Message[]) => void }) => {
  const [editedMessage, setEditedMessage] = useState<string>(message)

  const handleSaveEdited = async () => {
    const formattedHistory: Message[] = agent?.history.map((msg, i) => {
      if(i === index) {
        return { role: "user", content: editedMessage };
      }
      return msg;
    })
    if (formattedHistory && index != agent?.history.length - 1) {
      formattedHistory.splice(index + 1, 1)
    }

    setMessages(formattedHistory)

    if (agent && message) {
      try {
        await setAgent(agent.id, {
          ...agent,
          history: formattedHistory,
        });
        setIsEditing(false);
        reload();
      } catch (err) {
        console.log("error occured while clearing history: ", err);
        throw err;
      }
    }
  }

  const onEdit = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setEditedMessage(e.target.value)
  }

  return(
    <>
      <div className="flex gap-2">
        <Textarea className="border-[purple] flex w-max flex-col rounded-lg px-3 py-2 text-sm bg-muted max-w-[75%] prose prose-slate prose-sm dark:prose-invert ml-auto bg-primary text-green-900 dark:text-primary-foreground" key={message} onChange={e => onEdit(e)}>
          {editedMessage}
        </Textarea>
        <SaveIcon size={15} onClick={handleSaveEdited} />
        <X size={15} onClick={() => setIsEditing(false)} />
      </div>
    </>
  )
}