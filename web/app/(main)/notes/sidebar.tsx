"use client";

import { groupBy } from "lodash";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useState } from "react";

import { Check, Pen, Plus, Star, StarOff, UserPlus2, X } from "lucide-react";

import { changeName, deleteChat, repinChat } from "@/app/(main)/notes/actions";
import { createNewChat } from "@/app/actions";
import { Collab } from "@/components/collab";
import { HeaderTitle } from "@/components/header-title";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTranslations } from "@/i18n/provider";
import { revalidateNotes } from "@/lib/chat/revalidate";
import { useSocketOn } from "@/lib/socket/client";
import { cn } from "@/lib/utils";
import { Chat, User } from "@aleria/db";

export function useGroupByDateTitle(chats: Chat[]) {
  const t = useTranslations();

  return groupBy(chats, (chat) => {
    return t.formatDate(chat.createdAt ?? "", "EEEE, MMMM d");
  });
}

function Item({
  chat,
  isShared,
  isActive,
  user,
  members,
}: {
  chat: Chat;
  isShared: boolean;
  isActive: boolean;
  user: User;
  members?: User[];
}) {
  const t = useTranslations();
  const [edit, setEdit] = useState(false);

  function updateName(formData: FormData) {
    const name = formData.get("name") as string;

    changeName(name, chat);
    setEdit(false);
  }

  useSocketOn("chat_repinned", () => {
    revalidateNotes();
  });

  useSocketOn("chat_deleted", async () => {
    revalidateNotes();
  });

  return (
    <li
      key={chat.id}
      className={cn(
        "hover:bg-muted/50 group -mx-2 flex justify-between rounded-md px-2",
        (isActive || edit) && "bg-muted/50 text-primary",
      )}
    >
      {edit ? (
        <form className="flex w-full justify-between" action={updateName}>
          <input
            id="name"
            name="name"
            type="text"
            className="bg-muted/50 w-full rounded-md py-1.5 focus:outline-0"
            defaultValue={chat.name!}
            autoFocus
          />
          <div className="text-muted-foreground/50 invisible flex items-center align-middle group-hover:visible">
            <Button
              size="icon"
              variant="ghost"
              className="hover:text-primary h-6 w-7 rounded-full hover:bg-transparent"
            >
              <Check size={14} />
            </Button>
          </div>
        </form>
      ) : (
        <div className="flex w-full justify-between">
          <Link
            href={`/notes/${chat.id}`}
            className={cn("block grow py-1.5", isActive && "font-medium")}
          >
            {chat.name}
          </Link>
          <div className="text-muted-foreground/50 flex items-center align-middle group-hover:visible md:invisible">
            {!isShared && (
              <>
                <Button
                  size="icon"
                  variant="ghost"
                  className="hover:text-primary h-6 w-7 rounded-full hover:bg-transparent"
                  onClick={() => setEdit(true)}
                >
                  <Pen size={14} />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-6 w-7 rounded-full hover:bg-transparent hover:text-red-500"
                  onClick={() => chat.id && deleteChat(chat.id, user.id)}
                >
                  <X size={18} />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-6 w-7 rounded-full hover:bg-transparent hover:text-yellow-500"
                  onClick={() => chat.id && repinChat(chat.id, user.id)}
                >
                  {chat.isPinned ? <StarOff size={18} /> : <Star size={18} />}
                </Button>
                {!isShared && chat.usersToChats && (
                  <Collab
                    owner={user}
                    users={chat.usersToChats}
                    chat={chat}
                    members={members}
                    asChild
                  >
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-6 w-7 rounded-full hover:bg-transparent hover:text-blue-500"
                    >
                      <UserPlus2 size={16} />
                    </Button>
                  </Collab>
                )}
              </>
            )}

            {isShared && (
              <Badge className="visible ml-1 font-normal" variant="outline">
                {t.shared}
              </Badge>
            )}
          </div>
        </div>
      )}
    </li>
  );
}

export default function Sidebar({
  chats,
  user,
  hidden,
  members,
}: {
  chats: Chat[];
  user: User;
  hidden?: boolean;
  members?: User[];
}) {
  const t = useTranslations();
  const groupedChats = useGroupByDateTitle(
    chats.filter(({ isPinned }) => !isPinned),
  );
  const pathname = usePathname();
  const pinned = chats.filter(({ isPinned }) => !!isPinned);

  return (
    <div
      className={cn(
        pathname.split("/").length > 2 && "hidden shrink-0 grow pr-4 md:block",
      )}
    >
      <div className="bg-background sticky mb-4 flex items-center justify-between px-4 align-middle md:top-0 md:px-0">
        <HeaderTitle
          paths={[
            {
              title: "notes",
              href: "/notes",
              className: "inline-block",
            },
          ]}
        />

        <Button
          variant="ghost-primary"
          size="sm"
          onClick={() => createNewChat(t.newNote)}
          className="px-0"
        >
          <Plus size={18} className="sensitive-icon mr-1" /> add
        </Button>
      </div>

      {pinned?.length > 0 && (
        <>
          <p
            className={cn(
              "text-muted-foreground mb-1 flex items-center gap-1 px-4 align-middle font-semibold text-yellow-500 md:flex md:px-0",
              hidden && "hidden",
            )}
          >
            <Star size={18} /> {t.pinned}
          </p>
          <ul
            className={cn(
              "mb-6 flex-col gap-px px-4 md:flex md:px-2",
              hidden && "hidden",
            )}
          >
            {pinned.map((chat) => (
              <Item
                members={members}
                chat={chat}
                key={chat.id}
                isShared={user.id !== chat.userId}
                isActive={pathname.startsWith(`/notes/${chat.id}`)}
                user={user}
              />
            ))}
          </ul>
        </>
      )}
      {Object.entries(groupedChats).map(([date, chats]) => {
        return (
          <Fragment key={date}>
            <p
              className={cn(
                "text-muted-foreground mb-1 px-4 font-semibold md:flex md:px-0",
                hidden && "hidden",
              )}
            >
              {date}
            </p>
            <ul
              className={cn(
                "mb-6 flex-col gap-px px-4 md:flex md:px-2",
                hidden && "hidden",
              )}
            >
              {chats.map(
                (chat: Chat) =>
                  chat && (
                    <Item
                      members={members}
                      chat={chat}
                      key={chat.id}
                      isShared={user.id !== chat.userId}
                      isActive={pathname.startsWith(`/notes/${chat.id}`)}
                      user={user}
                    />
                  ),
              )}
            </ul>
          </Fragment>
        );
      })}
    </div>
  );
}
