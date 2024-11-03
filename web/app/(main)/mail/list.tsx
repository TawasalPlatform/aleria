"use client";

import Search from "@/app/(main)/dataroom/search";
import { HeaderTitle } from "@/components/header-title";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { Chat } from "@aleria/db";
import { formatDistanceToNowStrict } from "date-fns/formatDistanceToNowStrict";
import { Mail, UsersRound } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React from "react";

function Email({
  chat,
  isInCurrentThread,
}: {
  chat: Chat;
  isInCurrentThread: boolean;
}) {
  return (
    <Link
      href={`/mail/${chat.id}`}
      className={cn(
        "hover:bg-secondary/40 group relative flex cursor-pointer select-none flex-col rounded-md p-2 hover:visible",
        isInCurrentThread && "bg-secondary/60 hover:bg-secondary/80",
      )}
    >
      <h4 className="flex gap-2 font-semibold">
        <Mail size={18} className="mt-1 shrink-0" /> {chat.name}
      </h4>
      <p
        className="text-muted-foreground pl-7 text-sm"
        suppressHydrationWarning
      >
        {formatDistanceToNowStrict(chat.updatedAt, { addSuffix: true })}
      </p>

      {/* {email.attachments?.length > 0 && (
        <div>
          {email.attachments.map((attachment, index) => (
            <p
              key={index}
              className="mt-[2px] flex items-center gap-2 text-[12px] text-gray-500"
            >
              <Paperclip width={12} height={12} />({attachment?.name})
            </p>
          ))}
        </div>
      )} */}
    </Link>
  );
}

type Props = {
  chats: Chat[];
  currentChat?: Chat;
  // attachments?: Doc[];
  count: number;
  query?: string;
  offset: number;
  gmailAuthLink?: string;
  tokens: any; // fix
};

export const EmailList: React.FC<Props> = ({
  chats,
  currentChat,
  count,
  query,
  offset,
  gmailAuthLink,
  tokens,
}) => {
  const router = useRouter();
  const pathname = usePathname();

  const getLimit = (pageNumber: number | string) => {
    const params = new URLSearchParams();
    if (query) {
      params.append("search", query);
    }
    params.append("offset", pageNumber.toString());

    return `${pathname}?${params.toString()}`;
  };

  const handleShowMore = () => {
    router.replace(getLimit(offset + 20), {
      scroll: false,
    });
  };

  const basePath = [
    {
      href: "/mail",
      title: "mail",
    },
  ];

  const currentThread = chats.filter((chat) => chat.id === currentChat?.id);

  return (
    <main className="flex w-full justify-center md:h-full md:flex-row md:gap-4">
      <div className="w-full pb-4 pr-3 md:h-full">
        <header className="-mr-1 flex items-center justify-between align-middle md:mb-2 md:pb-2">
          <HeaderTitle paths={basePath} className="w-2/3 overflow-hidden" />
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="hover:bg-background hover:text-primary"
              >
                <UsersRound size={18} />
              </Button>
            </PopoverTrigger>
            <PopoverContent
              className="bg-background flex flex-col items-start gap-2"
              align="start"
            >
              {tokens?.map((token: any) => (
                <Button
                  key={token?.id}
                  className="bg-background text-accent-foreground hover:bg-background focus:bg-background focus:text-accent-foreground w-full"
                >
                  {token?.email}
                </Button>
              ))}

              {gmailAuthLink && (
                <Button className="w-full" asChild>
                  <Link href={gmailAuthLink} target="_blank">
                    link gmail account
                  </Link>
                </Button>
              )}
            </PopoverContent>
          </Popover>
        </header>

        <div className="bg-background top-0 z-10">
          <div className="mb-2 flex flex-col gap-2">
            {chats.length > 0 && <Search />}
          </div>
        </div>
        <div className="flex flex-col gap-2 pb-3">
          {chats.map((chat) => (
            <Email
              chat={chat}
              key={chat.id}
              isInCurrentThread={currentThread.includes(chat)}
            />
          ))}
          {chats.length > 0 && !query && chats.length < count && (
            <Button
              onClick={handleShowMore}
              className="bg-background text-accent-foreground hover:text-primary hover:bg-background focus:bg-background focus:text-accent-foreground w-full px-4"
            >
              show more
            </Button>
          )}
        </div>
      </div>
    </main>
  );
};
