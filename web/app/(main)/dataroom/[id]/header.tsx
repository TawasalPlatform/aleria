"use client";

import { createNewFolder } from "@/app/(main)/dataroom/actions";
import { AddLink } from "@/app/(main)/dataroom/add-link";
import Search from "@/app/(main)/dataroom/search";
import { SourceItem } from "@/app/(main)/dataroom/source-item";
import { Upload } from "@/app/(main)/dataroom/upload";
import { transformToHierarchy } from "@/app/(main)/dataroom/utils";
import { Collab } from "@/components/collab";
import { HeaderTitle } from "@/components/header-title";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { revalidateDataroom } from "@/lib/chat/revalidate";
import { useSocket, useSocketOn } from "@/lib/socket/client";
import { Chat, StrippedDoc, User } from "@aleria/db";
import { Database, FolderPlus, Text, UserPlus2 } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type Props = {
  docList: StrippedDoc[];
  chat: Chat;
  user: User;
};

export function Header({ docList, chat, user }: Props) {
  const searchParams = useSearchParams();
  const params = new URLSearchParams(searchParams);
  const router = useRouter();
  const pathname = usePathname();

  const chatDoc = docList.find(({ id }) => id === chat?.id);
  const folderContent = chat?.id
    ? docList.filter(({ id }) => id !== chat?.id)
    : docList;

  const { socket } = useSocket();

  useSocketOn("dataroom_uploaded", () => {
    revalidateDataroom();
  });

  useSocketOn("dataroom_summarized", () => {
    revalidateDataroom();
  });

  useSocketOn("open_file", (payload: { fileName: string }) => {
    params.set("fileName", payload.fileName);
    router.replace(`${pathname}?${params}`);
  });

  const filteredDocs = () => {
    const search = params.get("search")?.toLowerCase();

    if (search) {
      return folderContent.filter(({ name }) =>
        name?.toLowerCase()?.includes(search),
      );
    } else {
      return folderContent;
    }
  };

  const paths = [
    // {
    //   title: "dataroom",
    //   href: `/dataroom`,
    // },
    { title: chat.name! },
  ];

  return (
    <div className="bg-background border-b-muted sticky top-10 z-10 border-b pb-2">
      <div className="grid w-full grid-cols-3 items-center justify-between md:container md:px-0">
        <header className="flex items-center justify-start">
          <Button
            variant="ghost"
            className="hover:bg-background hover:text-primary flex gap-1"
            asChild
          >
            <Upload
              userId={user.id}
              basePath={chatDoc?.filePath}
              chatId={chat?.id}
            >
              <p className="hidden md:block">upload</p>
            </Upload>
          </Button>

          <Button
            variant="ghost"
            className="hover:bg-background hover:text-primary flex gap-1"
            onClick={() =>
              socket?.emit("dataroom_create_database", {
                userId: user.id,
                chatId: chat?.id,
                defaultPath: chatDoc?.filePath,
              })
            }
          >
            <Database size={18} />
            <p className="hidden md:block">new database</p>
          </Button>
        </header>

        <HeaderTitle paths={paths} className="text-center" />

        <header className="flex items-center justify-end">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="secondary"
                className="text-primary hover:text-primary rounded-full"
              >
                <Text size={18} className="sensitive-icon mr-1" />{" "}
                {docList.length - 1}{" "}
                <span className="ml-1 hidden sm:block">sources</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent
              align="end"
              className="ring-primary max-h-96 min-w-96 overflow-y-scroll p-0 ring-1"
            >
              <div className="mb-2 flex flex-col gap-2 px-2 pt-2">
                {docList.length > 0 && <Search />}
                <AddLink chatId={chat?.id} folder={chatDoc} />
              </div>

              <div className="flex flex-col gap-px">
                <Button
                  variant="ghost"
                  onClick={() =>
                    createNewFolder(user.id, chat?.id, chatDoc?.filePath)
                  }
                  className="text-muted-foreground hover:bg-background hover:text-primary place-self-start px-3"
                >
                  <FolderPlus size={18} className="sensitive-icon mr-1" />{" "}
                  create new folder
                </Button>

                {transformToHierarchy(
                  filteredDocs().map((doc) => ({
                    ...doc,
                  })),
                ).map((node, index) => (
                  <SourceItem
                    key={index}
                    node={node}
                    chatId={chat?.id}
                    userId={user.id}
                  />
                ))}
              </div>
            </PopoverContent>
          </Popover>

          {chatDoc?.id && chat?.usersToChats && user.id === chat.userId && (
            <Collab
              owner={user}
              users={chat.usersToChats}
              chat={chat}
              align="end"
              asChild
            >
              <Button
                variant="ghost"
                className="hover:bg-muted/50 rounded-full hover:text-blue-500"
              >
                <UserPlus2 size={18} className="mr-1" />
                <p className="hidden md:block">invite</p>
              </Button>
            </Collab>
          )}
        </header>
      </div>
    </div>
  );
}
