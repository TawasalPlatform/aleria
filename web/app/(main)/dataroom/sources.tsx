"use client";

import { createNewFolder } from "@/app/(main)/dataroom/actions";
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
import { FolderPlus, Star, UserPlus2 } from "lucide-react";
import { useSearchParams } from "next/navigation";

type Props = {
  docList: StrippedDoc[];
  chat?: Chat;
  user: User;
  members?: User[];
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

export function Sources({ docList, chat, user, members }: Props) {
  const searchParams = useSearchParams();
  const params = new URLSearchParams(searchParams);
  const localStorage = useLocalStorage();
  const { settings, storageLimit, plan } = useSettings();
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

  useSocketOn("csv_uploaded", () => {
    revalidateDataroom();
  });

  useSocketOn("csv_converted", () => {
    revalidateDataroom();
  });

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
              {!!storageLimit &&
                !!settings?.storageUsed &&
                storageLimit !== Infinity && (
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
                  members={members}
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
            <div className="-ml-4 mb-2 flex flex-col gap-2">
              {docList.length > 0 && <Search />}
            </div>
          </div>

          <div className="flex flex-col gap-px">
            {pinned?.length > 0 && (
              <>
                <p className="text-muted-foreground mb-1 flex items-center gap-1 align-middle font-semibold text-yellow-500 md:flex">
                  <Star size={18} /> {t.pinned}
                </p>
                <ul className="-ml-6 mb-6 flex-col gap-px md:flex">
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
                <div className="-ml-4" key={date}>
                  <p className="text-muted-foreground mb-1 px-4 font-semibold md:flex">
                    {date}
                  </p>
                  <ul className="-ml-2 mb-6 flex-col gap-px md:flex">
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
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </TriggerProvider>
  );
}
