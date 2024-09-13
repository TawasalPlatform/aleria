"use client";

import { Alert } from "@/components/chat/alert";
import { Button } from "@/components/ui/button";
import {
  Ban,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Forward,
  Loader2,
  Minimize2,
  Star,
  StarOff,
  Folder,
  Trash2,
  X,
} from "lucide-react";

import { updateMemory } from "@/app/(main)/notes/actions";
import { whitelist } from "@/app/auth/whitelist";
import { SelectContext } from "@/lib/chat/select";
import { DbOrClientMessage } from "@/lib/chat/use-chat";
import { useSocket } from "@/lib/socket/client";
import { Chat, User, Workspace } from "@aleria/db";
import { DropdownMenuSeparator } from "@radix-ui/react-dropdown-menu";
import { useContext } from "react";
import { pendingBadge } from "../header";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";

type Props = {
  user: User;
  chat?: Chat;
  feed: boolean | undefined;
  chatList?: Chat[];
  messages: DbOrClientMessage[];
  workspaces?: Workspace[];
};

const IconByStatus = {
  pending: pendingBadge,
  completed: <ChevronRight size={14} />,
  failed: <Ban size={14} className="text-red-500" />,
  executing: <Loader2 size={14} className="text-primary animate-spin" />,
};

export const SelectPanel = ({
  user,
  chat,
  feed,
  chatList,
  messages,
  workspaces,
}: Props) => {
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

  const forward = (forwardTo: string | undefined) => {
    try {
      const payload = {
        event: "forward_messages",
        forwardTo,
        chatId: chat?.id,
        messageIds: ids,
        chatKind: chat?.kind,
      };
      socket?.emit("forward_messages", payload);
      cancel();
    } catch (err) {
      console.log("error occured while clearing history: ", err);
      throw err;
    }
  };

  return (
    <>
      <div className="-ml-4 flex items-center gap-2">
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
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="group flex items-center gap-1 align-middle"
              onClick={async () => {
                cancel();
              }}
            >
              <Forward size={18} />
              <span className="hidden md:inline">Forward {ids.length}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56">
            <DropdownMenuLabel>forward to</DropdownMenuLabel>
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => forward("feed")}>
                feed
              </DropdownMenuItem>
              {!!chatList?.filter((chat) => chat.kind === "workspace")
                .length && (
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>workspaces</DropdownMenuSubTrigger>
                  <DropdownMenuPortal>
                    <DropdownMenuSubContent className="max-h-screen overflow-y-scroll">
                      {workspaces?.map((workspace) => {
                        const icon = workspace?.status
                          ? IconByStatus[workspace?.status]
                          : null;

                        return (
                          <DropdownMenuItem
                            key={workspace?.id}
                            className="flex max-w-[250px] items-center gap-2"
                            onClick={() => forward(workspace?.id)}
                          >
                            <span className="mr-3 text-center">{icon}</span>
                            {workspace?.name?.slice(0, 100)}
                          </DropdownMenuItem>
                        );
                      })}
                    </DropdownMenuSubContent>
                  </DropdownMenuPortal>
                </DropdownMenuSub>
              )}

              {!!chatList?.filter((chat) => chat.kind === "dataroom")
                .length && (
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>data room</DropdownMenuSubTrigger>
                  <DropdownMenuPortal>
                    <DropdownMenuSubContent className="max-h-screen overflow-y-scroll">
                      {chatList
                        ?.filter((chat) => chat.kind === "dataroom")
                        ?.map(({ id, name }) => (
                          <DropdownMenuItem
                            key={id}
                            className="flex max-w-[250px] items-center gap-2"
                            onClick={() => forward(id)}
                          >
                            <Folder size={16} /> {name?.slice(0, 100)}
                          </DropdownMenuItem>
                        ))}
                    </DropdownMenuSubContent>
                  </DropdownMenuPortal>
                </DropdownMenuSub>
              )}

              {!!chatList?.filter((chat) => chat.kind === "meeting").length && (
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>calendar</DropdownMenuSubTrigger>
                  <DropdownMenuPortal>
                    <DropdownMenuSubContent className="max-h-screen overflow-y-scroll">
                      {chatList
                        ?.filter((chat) => chat.kind === "meeting")
                        ?.map(({ id, name }) => (
                          <DropdownMenuItem
                            key={id}
                            className="flex max-w-[250px] items-center gap-2"
                            onClick={() => forward(id)}
                          >
                            <Calendar size={16} /> {name?.slice(0, 100)}
                          </DropdownMenuItem>
                        ))}
                    </DropdownMenuSubContent>
                  </DropdownMenuPortal>
                </DropdownMenuSub>
              )}

              {!!chatList?.filter((chat) => chat.kind === "notes").length && (
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>notes</DropdownMenuSubTrigger>
                  <DropdownMenuPortal>
                    <DropdownMenuSubContent className="max-h-screen overflow-y-scroll">
                      {chatList
                        ?.filter(
                          (chat) => chat.kind === "notes" && chat?.isPinned,
                        )
                        ?.map(({ id, name }) => (
                          <DropdownMenuItem
                            key={id}
                            className="flex max-w-[250px] items-center gap-2"
                            onClick={() => forward(id)}
                          >
                            <Star size={16} /> {name?.slice(0, 100)}
                          </DropdownMenuItem>
                        ))}
                      <DropdownMenuSeparator />
                      {chatList
                        ?.filter(
                          (chat) => chat.kind === "notes" && !chat?.isPinned,
                        )
                        ?.map(({ id, name }) => (
                          <DropdownMenuItem
                            key={id}
                            className="flex max-w-[250px] items-center gap-2"
                            onClick={() => forward(id)}
                          >
                            <StarOff size={16} /> {name?.slice(0, 100)}
                          </DropdownMenuItem>
                        ))}
                    </DropdownMenuSubContent>
                  </DropdownMenuPortal>
                </DropdownMenuSub>
              )}

              {whitelist.includes(user.email) &&
                !!chatList?.filter((chat) => chat.kind === "books").length && (
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger>books</DropdownMenuSubTrigger>
                    <DropdownMenuPortal>
                      <DropdownMenuSubContent className="max-h-screen overflow-y-scroll">
                        {chatList
                          ?.filter((chat) => chat.kind === "books")
                          ?.map(({ id, name }) => (
                            <DropdownMenuItem
                              key={id}
                              className="flex max-w-[250px] items-center gap-2"
                              onClick={() => forward(id)}
                            >
                              {name?.slice(0, 100)}
                            </DropdownMenuItem>
                          ))}
                      </DropdownMenuSubContent>
                    </DropdownMenuPortal>
                  </DropdownMenuSub>
                )}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <p className="text-muted-foreground text-center text-sm">
        {ids.length > 0 && <>{ids.length} messages selected</>}
      </p>
      <div className="-mr-4 flex justify-end text-right">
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
