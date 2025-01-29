"use client";

import { createDatabase, createNewFolder } from "@/app/(main)/dataroom/actions";
import { AddLink } from "@/app/(main)/dataroom/add-link";
import Search from "@/app/(main)/dataroom/search";
import { SourceItem } from "@/app/(main)/dataroom/source-item";
import { Upload } from "@/app/(main)/dataroom/upload";
import {
  formatStorage,
  transformToHierarchy,
} from "@/app/(main)/dataroom/utils";
import { Collab } from "@/components/collab";
import { HeaderTitle } from "@/components/header-title";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Progress } from "@/components/ui/progress";
import { useTranslations } from "@/i18n/provider";
import { revalidateDataroom } from "@/lib/chat/revalidate";
import { useSettings } from "@/lib/settings-provider";
import { useSocketOn } from "@/lib/socket/client";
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

  const t = useTranslations();
  const { subscription, storageLimit, settings } = useSettings();
  const isStorageExceeded =
    Number(settings?.storageUsed) >= Number(storageLimit);

  const chatDoc = docList.find(({ id }) => id === chat?.id);
  const folderContent = chat?.id
    ? docList.filter(({ id }) => id !== chat?.id)
    : docList;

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

  useSocketOn("connections_updated", () => {
    revalidateDataroom();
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
          {subscription !== "lite" && (
            <Button
              variant="ghost"
              className="hover:bg-background hover:text-primary flex gap-1"
              onClick={() =>
                createDatabase(user.id, chatDoc?.filePath, chat?.id)
              }
            >
              <Database size={18} />
              <p className="hidden md:block">{t.newDatabase}</p>
            </Button>
          )}
          {!isStorageExceeded && (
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
                <p className="hidden md:block">{t.upload}</p>
              </Upload>
            </Button>
          )}
          {!!storageLimit && !!settings?.storageUsed && (
            <div className="my-2 flex items-center gap-2 px-3">
              <Progress
                className="text-primary flex w-[150px] flex-1 self-center"
                value={(settings?.storageUsed / storageLimit) * 100}
              />
              <p className="text-muted-foreground text-sm">
                {formatStorage(storageLimit - settings?.storageUsed)} {t.left}
              </p>
            </div>
          )}
        </header>

        <HeaderTitle paths={paths} className="text-center" />

        <header className="flex items-center justify-end">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="secondary"
                className="text-primary hover:text-primary rounded-full"
              >
                <Text size={18} className="sensitive-icon mr-1" />
                {docList.length - 1}
                <span className="ml-1 hidden sm:block">{t.sources}</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent
              align="end"
              className="ring-primary max-h-96 min-w-[80vw] overflow-y-scroll p-0 ring-1 md:min-w-96"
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
                  {t.createNewChat}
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
            <Collab owner={user} users={chat.usersToChats} chat={chat} asChild>
              <Button
                variant="ghost"
                className="hover:bg-muted/50 rounded-full hover:text-blue-500"
              >
                <UserPlus2 size={18} className="mr-1" />
                <p className="hidden md:block">{t.invite}</p>
              </Button>
            </Collab>
          )}
        </header>
      </div>
    </div>
  );
}
