"use client";

import { createNewChat } from "@/app/actions";
import TryFeedBanner from "@/components/banners/try-feed";
import { HeaderTitle } from "@/components/header-title";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { revalidateNotes } from "@/lib/chat/revalidate";
import { useSocketOn } from "@/lib/socket/client";
import { cn, copyToClipboard } from "@/lib/utils";
import { Chat, User } from "@aleria/db";
import { groupBy } from "lodash";
import { Check, Pen, Plus, Star, StarOff, UserPlus2, X } from "lucide-react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { changeName, deleteChat, repinChat } from "./actions";

function createTitle(chat: Chat | null): string {
  return new Date(chat?.createdAt ?? "").toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    weekday: "short",
  });
}

function groupByDateTitle(chats: Chat[]) {
  return groupBy(chats, (chat) => {
    return createTitle(chat);
  });
}

function Item({
  chat,
  isShared,
  isActive,
  userId,
}: {
  chat: Chat;
  isShared: boolean;
  isActive: boolean;
  userId: string;
}) {
  const [edit, setEdit] = useState(false);
  const params = useParams();

  function updateName(formData: FormData) {
    const name = formData.get("name") as string;

    changeName(name, chat);
    setEdit(false);
  }

  function invite() {
    const inviteLink = params?.id
      ? window.location.href + "/join"
      : window.location.href + "/" + chat.id + "/join";
    copyToClipboard(inviteLink);

    toast.success("link copied");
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
        "hover:bg-muted/50 group -mx-2 flex justify-between rounded-md px-2 text-sm",
        (isActive || edit) && "bg-muted/50",
      )}
    >
      {edit ? (
        <form className="flex w-full justify-between" action={updateName}>
          <input
            id="name"
            name="name"
            type="text"
            className="w-full rounded-md py-2 focus:outline-0"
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
            className={cn("block grow py-2", isActive && "font-medium")}
          >
            {chat.name}
          </Link>
          <div className="text-muted-foreground/50 flex items-center align-middle group-hover:visible md:invisible">
            {isShared && (
              <Badge className="ml-1 font-normal md:visible" variant="outline">
                shared
              </Badge>
            )}
            {!isShared && (
              <Button
                size="icon"
                variant="ghost"
                className="hover:text-primary h-6 w-7 rounded-full hover:bg-transparent"
                onClick={() => setEdit(true)}
              >
                <Pen size={14} />
              </Button>
            )}
            {!isShared && (
              <Button
                size="icon"
                variant="ghost"
                className="h-6 w-7 rounded-full hover:bg-transparent hover:text-red-500"
                onClick={() => chat.id && deleteChat(chat.id, userId)}
              >
                <X size={18} />
              </Button>
            )}
            {!isShared && (
              <Button
                size="icon"
                variant="ghost"
                className="h-6 w-7 rounded-full hover:bg-transparent hover:text-yellow-500"
                onClick={() => chat.id && repinChat(chat.id, userId)}
              >
                {chat.isPinned ? <StarOff size={18} /> : <Star size={18} />}
              </Button>
            )}
            {!isShared && (
              <Button
                size="icon"
                variant="ghost"
                className="h-6 w-7 rounded-full hover:bg-transparent hover:text-blue-500"
                onClick={invite}
              >
                <UserPlus2 size={16} />
              </Button>
            )}
          </div>
        </div>
      )}
    </li>
  );
}

export default function Sidebar({
  chat,
  chats,
  user,
  hidden,
}: {
  chat?: Chat | null;
  chats: Chat[];
  user: User;
  hidden?: boolean;
}) {
  const groupedChats = groupByDateTitle(
    chats.filter(({ isPinned }) => !isPinned),
  );
  const pathname = usePathname();
  const pinned = chats.filter(({ isPinned }) => !!isPinned);

  const basePath = [
    {
      href: "/notes",
      title: "notes",
      className: !chat?.id ? "inline-block" : "",
    },
  ];
  const paths = chat?.id ? [...basePath, { title: chat.name! }] : basePath;

  return (
    <div className="md:pr-2">
      <header className="bg-background sticky top-0 flex items-center justify-between px-4 md:px-0">
        <HeaderTitle paths={paths} />

        <Button
          variant="ghost"
          size="icon"
          onClick={() => createNewChat()}
          className="hover:bg-background hover:text-primary"
        >
          <Plus size={18} />
        </Button>
      </header>
      <div className="pt-2">
        {pinned?.length > 0 && (
          <>
            <p
              className={cn(
                "text-muted-foreground mb-1 flex items-center gap-1 px-4 align-middle text-sm font-semibold text-yellow-500 md:flex md:px-0",
                hidden && "hidden",
              )}
            >
              <Star size={18} /> Pinned
            </p>
            <ul
              className={cn(
                "mb-6 flex-col gap-px px-4 md:flex md:px-2",
                hidden && "hidden",
              )}
            >
              {pinned.map((chat) => (
                <Item
                  chat={chat}
                  key={chat.id}
                  isShared={user.id !== chat.userId}
                  isActive={pathname.startsWith(`/notes/${chat.id}`)}
                  userId={user.id}
                />
              ))}
            </ul>
          </>
        )}
        {Object.entries(groupedChats).map(([date, chats]) => {
          return (
            <>
              <p
                className={cn(
                  "text-muted-foreground mb-1 px-4 text-sm font-semibold md:flex md:px-0",
                  hidden && "hidden",
                )}
              >
                {date}
              </p>
              <ul
                key={date}
                className={cn(
                  "mb-6 flex-col gap-px px-4 md:flex md:px-2",
                  hidden && "hidden",
                )}
              >
                {chats.map(
                  (chat: Chat) =>
                    chat && (
                      <Item
                        chat={chat}
                        key={chat.id}
                        isShared={user.id !== chat.userId}
                        isActive={pathname.startsWith(`/notes/${chat.id}`)}
                        userId={user.id}
                      />
                    ),
                )}
              </ul>
            </>
          );
        })}
        <div className="px-2">
          <TryFeedBanner />
        </div>
      </div>
    </div>
  );
}
