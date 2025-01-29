"use client";

import { createNewFolder } from "@/app/(main)/dataroom/actions";
import { AddLink } from "@/app/(main)/dataroom/add-link";
import Search from "@/app/(main)/dataroom/search";
import { SourceItem } from "@/app/(main)/dataroom/source-item";
import { Upload } from "@/app/(main)/dataroom/upload";
import {
  DocNode,
  formatStorage,
  transformToHierarchy,
} from "@/app/(main)/dataroom/utils";
import { Collab } from "@/components/collab";
import { useLocalStorage } from "@/components/connecting";
import { HeaderTitle } from "@/components/header-title";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useTranslations } from "@/i18n/provider";
import { revalidateDataroom } from "@/lib/chat/revalidate";
import { useSettings } from "@/lib/settings-provider";
import { useSocketOn } from "@/lib/socket/client";
import { Chat, StrippedDoc, User } from "@aleria/db";
import { TriggerProvider } from "@trigger.dev/react";
import { fromPairs, groupBy, sortBy } from "lodash";
import { Database, FolderPlus, Star, UserPlus2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Fragment } from "react";
import { createDatabase } from "./actions";

type Props = {
  docList: StrippedDoc[];
  chat?: Chat;
  user: User;
};

function GroupByDateTitle(docNodes: DocNode[]) {
  const t = useTranslations();
  const grouped = groupBy(docNodes, (doc) => {
    return t.formatDate(doc.doc.createdAt ?? "", "EEEE, MMMM d");
  });

  const entriesWithDates = Object.entries(grouped).map(([key, value]) => ({
    date: new Date(value[0].doc.createdAt),
    value,
  }));

  const sortedByDates = sortBy(
    entriesWithDates,
    (entry) => -entry.date.getTime(),
  );

  return fromPairs(
    sortedByDates.map(({ date, value }) => [
      t.formatDate(date, "EEEE, MMMM d"),
      value,
    ]),
  );
}

export function Sources({ docList, chat, user }: Props) {
  const searchParams = useSearchParams();
  const params = new URLSearchParams(searchParams);
  const localStorage = useLocalStorage();
  const { settings, storageLimit, subscription } = useSettings();
  const isStorageExceeded =
    Number(settings?.storageUsed) >= Number(storageLimit);
  const t = useTranslations();

  const chatDoc = docList.find(({ id }) => id === chat?.id);
  const folderContent = chat?.id
    ? docList.filter(({ id }) => id !== chat?.id)
    : docList;

  const baseIp = localStorage?.getItem("baseIp");

  const triggerUrl = baseIp
    ? `http://${baseIp}:3030`
    : process.env.NEXT_PUBLIC_TRIGGER_API_URL!;

  useSocketOn("dataroom_uploaded", () => {
    revalidateDataroom();
  });

  useSocketOn("dataroom_summarized", () => {
    revalidateDataroom();
  });

  useSocketOn("connections_updated", () => {
    revalidateDataroom();
  });

  useSocketOn("file_deleted", async () => {
    revalidateDataroom();
  });

  useSocketOn("chat_repinned", () => {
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

  const basePath = [
    {
      href: "/dataroom",
      title: "dataroom",
      className: !chatDoc?.id ? "inline-block" : "",
    },
  ];
  const paths = chatDoc?.id ? [{ title: chatDoc.name! }] : basePath;

  const hierarchy = transformToHierarchy(
    filteredDocs().map((doc) => ({
      ...doc,
    })),
  );
  const pinned = hierarchy.filter((doc) => !!doc.doc.isPinned);
  const unpinned = hierarchy.filter((doc) => !doc.doc.isPinned);
  const groupedFolders = GroupByDateTitle(unpinned);

  return (
    <TriggerProvider
      publicApiKey={process.env.NEXT_PUBLIC_TRIGGER_PUBLIC_API_KEY!}
      apiUrl={triggerUrl}
    >
      <main className="flex w-full justify-center md:h-full md:flex-row md:gap-4">
        <div className="w-full pb-4 md:h-full">
          <header className="-mr-1 mb-2 flex flex-col gap-2 align-middle md:mb-2 md:flex-row md:items-center md:justify-between">
            <HeaderTitle paths={paths} className="w-2/3 overflow-hidden" />

            <div className="flex flex-col gap-2 md:flex-row">
              {!!storageLimit && !!settings?.storageUsed && (
                <div className="my-2 flex items-center gap-2 px-3">
                  <Progress
                    className="text-primary flex w-[200px] flex-1 self-center"
                    value={(settings?.storageUsed / storageLimit) * 100}
                  />
                  <p className="text-muted-foreground text-sm">
                    {formatStorage(storageLimit - settings?.storageUsed)}{" "}
                    {t.left}
                  </p>
                </div>
              )}
              {!isStorageExceeded && (
                <Button
                  variant="secondary"
                  size="sm"
                  className="hover:bg-background hover:text-primary"
                  asChild
                  disabled={isStorageExceeded}
                >
                  <Upload
                    userId={user.id}
                    basePath={chatDoc?.filePath}
                    chatId={chat?.id}
                  >
                    upload new file
                  </Upload>
                </Button>
              )}

              {subscription !== "lite" && (
                <Button
                  variant="secondary"
                  size="sm"
                  className="hover:bg-background hover:text-primary gap-2"
                  onClick={() =>
                    createDatabase(user.id, chatDoc?.filePath, chat?.id)
                  }
                >
                  <Database size={18} /> create database
                </Button>
              )}

              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  createNewFolder(user.id, chat?.id, chatDoc?.filePath)
                }
                className="hover:bg-background hover:text-primary gap-2"
              >
                <FolderPlus size={18} className="sensitive-icon" />{" "}
                {t.createNewChat}
              </Button>

              {chatDoc?.id && chat?.usersToChats && user.id === chat.userId && (
                <Collab
                  owner={user}
                  users={chat.usersToChats}
                  chat={chat}
                  asChild
                >
                  <Button
                    size="sm"
                    variant="secondary"
                    className="h-6 w-7 rounded-full hover:bg-transparent hover:text-blue-500"
                  >
                    <UserPlus2 size={16} /> {t.inviteNewPeople}
                  </Button>
                </Collab>
              )}
            </div>
          </header>

          <div className="bg-background top-0 z-10">
            <div className="mb-2 flex flex-col gap-2">
              <AddLink chatId={chat?.id} folder={chatDoc} />
              {docList.length > 0 && <Search />}
            </div>
          </div>

          <div className="flex flex-col gap-px">
            {pinned?.length > 0 && (
              <>
                <p className="text-muted-foreground mb-1 flex items-center gap-1 align-middle font-semibold text-yellow-500 md:flex">
                  <Star size={18} /> {t.pinned}
                </p>
                <ul className="mb-6 flex-col gap-px md:flex">
                  {pinned.map((node, index) => (
                    <SourceItem
                      key={index}
                      node={node}
                      chatId={chat?.id}
                      userId={user.id}
                    />
                  ))}
                </ul>
              </>
            )}
            {Object.entries(groupedFolders).map(([date, docs]) => {
              return (
                <Fragment key={date}>
                  <p className="text-muted-foreground mb-1 font-semibold md:flex">
                    {date}
                  </p>
                  <ul className="mb-6 flex-col gap-px md:flex">
                    <div className="flex flex-col gap-px">
                      {docs.map((node, index) => (
                        <SourceItem
                          key={index}
                          node={node}
                          chatId={chat?.id}
                          userId={user.id}
                        />
                      ))}
                    </div>
                  </ul>
                </Fragment>
              );
            })}
          </div>
        </div>
      </main>
    </TriggerProvider>
  );
}
