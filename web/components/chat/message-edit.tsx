"use client";

import { Model } from "@/components/chat/index";
import { Textarea } from "@/components/ui/textarea";
import { useSocket } from "@/lib/chat/socket";
import logger from "@/lib/logger";
import { Agent } from "@/types/common";
import { Check, X } from "lucide-react";
import { ChangeEvent, Dispatch, SetStateAction, useState } from "react";

export const MessageEdit = ({
  id,
  content,
  setIsEditing,
  agent,
  model,
}: {
  id?: string;
  content: string;
  setIsEditing: Dispatch<SetStateAction<boolean>>;
  agent: Agent;
  model: Model;
}) => {
  const [editedContent, setEditedContent] = useState<string>(content);
  const socket = useSocket();

  const handleSaveEdited = async () => {
    if (editedContent !== content && editedContent.length > 0) {
      if (agent && content) {
        try {
          setIsEditing(false);
          const payload = {
            agentId: agent.id,
            content: editedContent,
            messageId: id,
            model: model,
          };
          socket.send?.("message:edited", payload);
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
    setEditedContent(e.target.value);
  };

  return (
    <>
      <div className="mr-4 flex items-center gap-1">
        <Textarea
          className="text-md bg-primary dark:text-primary-foreground ml-auto flex w-[50%] flex-col rounded-3xl px-3 py-2 focus-visible:ring-transparent"
          key={content}
          rows={2}
          onChange={(e) => onEdit(e)}
          onFocus={(e) => onFocus(e)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              setIsEditing(false);
            }
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSaveEdited();
            }
          }}
          autoFocus
        >
          {editedContent}
        </Textarea>
        <div className="flex flex-col gap-2">
          <button
            className="text-muted-foreground hover:text-card-foreground mr-2 transition-colors"
            onClick={() => setIsEditing(false)}
          >
            <X size={20} />
          </button>
          <button
            className="text-muted-foreground hover:text-card-foreground mr-2 transition-colors"
            onClick={handleSaveEdited}
          >
            <Check size={20} />
          </button>
        </div>
      </div>
    </>
  );
};
