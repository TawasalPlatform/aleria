"use client";

import { Alert } from "@/components/chat/alert";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Forward, Minimize2, Trash2, X } from "lucide-react";

import { updateMemory } from "@/app/(main)/notes/actions";
import { ForwardMenu } from "@/components/chat/forward-menu";
import { SelectContext } from "@/lib/chat/select";
import { DbOrClientMessage } from "@/lib/chat/use-chat";
import { useSocket } from "@/lib/socket/client";
import { Chat, User } from "@aleria/db";
import { useContext } from "react";

type Props = {
  user: User;
  feed: boolean | undefined;
  messages: DbOrClientMessage[];
  chat?: Chat;
};

export const SelectPanel = ({ user, chat, feed, messages }: Props) => {
  const { ids, cancel, selectMsgAll } = useContext(SelectContext);
  const { socket } = useSocket();

  async function onClear() {
    try {
      const payload = {
        event: "chat_cleared",
        chatId: chat?.id || null,
        ids,
      };
      socket?.emit("chat_cleared", payload);
      cancel();
    } catch (err) {
      console.log("error occured while clearing history: ", err);
      throw err;
    }
  }

  return (
    <>
      <div className="flex basis-1/3 items-center gap-px">
        <Alert
          btn={
            <Button
              variant="ghost"
              className="group flex items-center gap-1 align-middle text-red-500 hover:text-red-700"
              disabled={ids.length < 1}
            >
              <Trash2
                size={18}
                className="text-red-500 group-hover:text-red-700"
              />
              <span className="hidden md:inline">Delete {ids.length}</span>
            </Button>
          }
          title="Do you really want to clear chat?"
          onAccept={onClear}
        />
        {feed && (
          <Button
            variant="ghost"
            disabled={ids.length < 1}
            className="group flex items-center gap-1 align-middle"
            onClick={async () => {
              await updateMemory(user.id, ids);
              cancel();
            }}
          >
            <Minimize2 size={18} />
            <span className="hidden md:inline">Summarize {ids.length}</span>
          </Button>
        )}
        <ForwardMenu
          trigger={
            <Button
              disabled={ids.length < 1}
              variant="ghost"
              className="group flex items-center gap-1 align-middle"
            >
              <Forward size={18} />
              <span className="hidden md:inline">Forward {ids.length}</span>
            </Button>
          }
          email={user?.email}
          chat={chat}
        />
      </div>
      <p className="text-muted-foreground basis-1/3 text-center text-sm">
        {ids.length > 0 && <>{ids.length} selected</>}
      </p>
      <div className="flex basis-1/3 items-center justify-end gap-px">
        <Button
          variant="ghost"
          className="group flex items-center gap-1 align-middle"
          onClick={() => selectMsgAll(messages.map(({ id }) => id))}
        >
          <CheckCircle2 size={18} />
          <span className="hidden md:inline">Select all</span>
        </Button>
        <Button
          variant="ghost"
          className="group flex items-center gap-1 align-middle"
          onClick={cancel}
        >
          <X size={18} />
          <span className="hidden md:inline">Cancel</span>
        </Button>
      </div>
    </>
  );
};
