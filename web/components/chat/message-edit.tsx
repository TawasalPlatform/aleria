"use client";

import { AutoTextarea } from "@/components/chat/auto-textarea";
import { DbOrClientMessage } from "@/lib/chat/use-chat";
import logger from "@/lib/logger";
import { useSocket } from "@/lib/socket/client";
import { Chat, Model } from "@aleria/db";
import { Check, X } from "lucide-react";
import { ChangeEvent, Dispatch, SetStateAction, useState } from "react";

export const MessageEdit = ({
  id,
  content,
  setIsEditing,
  chat,
  model,
  setMessages,
  teamId,
}: {
  id?: string;
  content: string;
  setIsEditing: Dispatch<SetStateAction<boolean>>;
  chat?: Chat;
  model: Model;
  setMessages: React.Dispatch<React.SetStateAction<DbOrClientMessage[]>>;
  teamId?: string | undefined;
}) => {
  const [editedContent, setEditedContent] = useState<string>(content);
  const { socket } = useSocket();

  const handleSaveEdited = async () => {
    if (editedContent !== content && editedContent.length > 0) {
      try {
        setIsEditing(false);
        const payload = {
          chatId: chat?.id,
          content: editedContent,
          messageId: id,
          teamId,
          model,
          chatKind: chat?.kind,
        };

        setMessages((oldMessages) =>
          oldMessages.slice(
            0,
            oldMessages.findIndex((message) => message.id === id),
          ),
        );

        socket?.emit("message_edited", payload);
      } catch (error) {
        logger.error("error occured while setting new history: ", { error });
        throw error;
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
      <div className="flex flex-row-reverse items-center gap-1">
        <AutoTextarea
          dir="auto"
          className="text-md text-md bg-primary dark:text-primary-foreground flex basis-2/3 flex-col rounded-3xl px-3 py-2 focus-visible:ring-transparent md:basis-[655px]"
          key={content}
          rows={5}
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
        </AutoTextarea>
        <div className="ms-auto flex flex-col gap-2">
          <button
            className="text-muted-foreground hover:text-card-foreground me-2 transition-colors"
            onClick={() => setIsEditing(false)}
          >
            <X size={20} />
          </button>
          <button
            className="text-muted-foreground hover:text-card-foreground me-2 transition-colors"
            onClick={handleSaveEdited}
          >
            <Check size={20} />
          </button>
        </div>
      </div>
    </>
  );
};
