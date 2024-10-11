"use client";

import { Calendar, Folder, Loader2, Star, StarOff } from "lucide-react";

import { whitelist } from "@/app/auth/whitelist";
import { useTranslations } from "@/i18n/provider";
import { SelectContext } from "@/lib/chat/select";
import { useSocket } from "@/lib/socket/client";
import { Chat } from "@aleria/db";
import { DropdownMenuSeparator } from "@radix-ui/react-dropdown-menu";
import { ReactNode, useContext } from "react";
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
  trigger: ReactNode;
  email?: string;
  chat?: Chat;
};

export const ForwardMenu = ({ email, chat, trigger }: Props) => {
  const t = useTranslations();
  const { ids, cancel, workspaces, chatList } = useContext(SelectContext);
  const { socket } = useSocket();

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
    <DropdownMenu>
      <DropdownMenuTrigger asChild onClick={(e) => e.preventDefault()}>
        {trigger}
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" side="right">
        <DropdownMenuLabel>forward to</DropdownMenuLabel>
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => forward("feed")}>
            feed
          </DropdownMenuItem>
          {!!workspaces?.filter(
            (workspace) => workspace?.status === "executing",
          ).length && (
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                {t.menu.workspaces}
              </DropdownMenuSubTrigger>
              <DropdownMenuPortal>
                <DropdownMenuSubContent
                  className="max-h-screen overflow-y-scroll"
                  hideWhenDetached={false}
                >
                  {workspaces
                    ?.filter((workspace) => workspace?.status === "executing")
                    ?.map((workspace) => {
                      return (
                        <DropdownMenuItem
                          key={workspace?.id}
                          className="flex max-w-[250px] items-center gap-2 overflow-x-hidden whitespace-nowrap"
                          onClick={() => forward(workspace?.id)}
                        >
                          <span className="text-center">
                            <Loader2
                              size={14}
                              className="text-primary min-w-max animate-spin"
                            />
                          </span>
                          {workspace?.name?.slice(0, 30)}
                        </DropdownMenuItem>
                      );
                    })}
                </DropdownMenuSubContent>
              </DropdownMenuPortal>
            </DropdownMenuSub>
          )}

          {!!chatList?.filter((chat) => chat.kind === "dataroom").length && (
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>{t.menu.dataroom}</DropdownMenuSubTrigger>
              <DropdownMenuPortal>
                <DropdownMenuSubContent className="max-h-screen overflow-y-scroll">
                  {chatList
                    ?.filter((chat) => chat.kind === "dataroom")
                    ?.map(({ id, name }) => (
                      <DropdownMenuItem
                        key={id}
                        className="flex max-w-[250px] items-center gap-2 overflow-x-hidden whitespace-nowrap"
                        onClick={() => forward(id)}
                      >
                        <Folder size={16} className="min-w-max" />{" "}
                        {name?.slice(0, 30)}
                      </DropdownMenuItem>
                    ))}
                </DropdownMenuSubContent>
              </DropdownMenuPortal>
            </DropdownMenuSub>
          )}

          {!!chatList?.filter((chat) => chat.kind === "meeting").length && (
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>{t.menu.calendar}</DropdownMenuSubTrigger>
              <DropdownMenuPortal>
                <DropdownMenuSubContent className="max-h-screen overflow-y-scroll">
                  {chatList
                    ?.filter((chat) => chat.kind === "meeting")
                    ?.map(({ id, name }) => (
                      <DropdownMenuItem
                        key={id}
                        className="flex max-w-[250px] items-center gap-2 overflow-x-hidden whitespace-nowrap"
                        onClick={() => forward(id)}
                      >
                        <Calendar size={16} className="min-w-max" />{" "}
                        {name?.slice(0, 30)}
                      </DropdownMenuItem>
                    ))}
                </DropdownMenuSubContent>
              </DropdownMenuPortal>
            </DropdownMenuSub>
          )}

          {!!chatList?.filter((chat) => chat.kind === "notes").length && (
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>{t.menu.notes}</DropdownMenuSubTrigger>
              <DropdownMenuPortal>
                <DropdownMenuSubContent className="max-h-screen overflow-x-hidden overflow-y-scroll whitespace-nowrap">
                  {chatList
                    ?.filter((chat) => chat.kind === "notes" && chat?.isPinned)
                    ?.map(({ id, name }) => (
                      <DropdownMenuItem
                        key={id}
                        className="flex max-w-[250px] items-center gap-2"
                        onClick={() => forward(id)}
                      >
                        <Star size={16} className="min-w-max" />{" "}
                        {name?.slice(0, 30)}
                      </DropdownMenuItem>
                    ))}
                  <DropdownMenuSeparator />
                  {chatList
                    ?.filter((chat) => chat.kind === "notes" && !chat?.isPinned)
                    ?.map(({ id, name }) => (
                      <DropdownMenuItem
                        key={id}
                        className="flex max-w-[250px] items-center gap-2"
                        onClick={() => forward(id)}
                      >
                        <StarOff size={16} className="min-w-max" />{" "}
                        {name?.slice(0, 30)}
                      </DropdownMenuItem>
                    ))}
                </DropdownMenuSubContent>
              </DropdownMenuPortal>
            </DropdownMenuSub>
          )}

          {email &&
            whitelist.includes(email) &&
            !!chatList?.filter((chat) => chat.kind === "books").length && (
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>{t.menu.books}</DropdownMenuSubTrigger>
                <DropdownMenuPortal>
                  <DropdownMenuSubContent className="max-h-screen overflow-x-hidden overflow-y-scroll whitespace-nowrap">
                    {chatList
                      ?.filter((chat) => chat.kind === "books")
                      ?.map(({ id, name }) => (
                        <DropdownMenuItem
                          key={id}
                          className="flex max-w-[250px] items-center gap-2"
                          onClick={() => forward(id)}
                        >
                          {name?.slice(0, 30)}
                        </DropdownMenuItem>
                      ))}
                  </DropdownMenuSubContent>
                </DropdownMenuPortal>
              </DropdownMenuSub>
            )}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
