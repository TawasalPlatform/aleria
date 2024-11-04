"use client";

import { createNewFolder } from "@/app/(main)/dataroom/actions";
import { AddLink } from "@/app/(main)/dataroom/add-link";
import Search from "@/app/(main)/dataroom/search";
import { SourceItem } from "@/app/(main)/dataroom/source-item";
import { Upload } from "@/app/(main)/dataroom/upload";
import { transformToHierarchy } from "@/app/(main)/dataroom/utils";
import { Collab } from "@/components/collab";
import { useLocalStorage } from "@/components/connecting";
import { HeaderTitle } from "@/components/header-title";
import { Button } from "@/components/ui/button";
import { revalidateDataroom } from "@/lib/chat/revalidate";
import { useSocket, useSocketOn } from "@/lib/socket/client";
import { Chat, StrippedDoc, User } from "@aleria/db";
import { TriggerProvider } from "@trigger.dev/react";
import { Database, FolderPlus, UserPlus2 } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type Props = {
  docList: StrippedDoc[];
  chat?: Chat;
  user: User;
};

export function Sidebar({ docList, chat, user }: Props) {
  const searchParams = useSearchParams();
  const params = new URLSearchParams(searchParams);
  const router = useRouter();
  const pathname = usePathname();
  const localStorage = useLocalStorage();

  const chatDoc = docList.find(({ id }) => id === chat?.id);
  const folderContent = chat?.id
    ? docList.filter(({ id }) => id !== chat?.id)
    : docList;

  const baseIp = localStorage?.getItem("baseIp");

  const triggerUrl = baseIp
    ? `http://${baseIp}:3030`
    : process.env.NEXT_PUBLIC_TRIGGER_API_URL!;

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

  const basePath = [
    {
      href: "/dataroom",
      title: "dataroom",
      className: !chatDoc?.id ? "inline-block" : "",
    },
  ];

  const paths = chatDoc?.id ? [{ title: chatDoc.name! }] : basePath;
  return (
    <TriggerProvider
      publicApiKey={process.env.NEXT_PUBLIC_TRIGGER_PUBLIC_API_KEY!}
      apiUrl={triggerUrl}
    >
      <main className="flex w-full justify-center md:h-full md:flex-row md:gap-4">
        <div className="w-full pb-4 md:h-full">
          <header className="-mr-1 flex items-center justify-between align-middle md:mb-2 md:pb-2">
            <HeaderTitle paths={paths} className="w-2/3 overflow-hidden" />

            <Button
              variant="ghost"
              size="icon"
              className="hover:bg-background hover:text-primary"
              asChild
            >
              <Upload
                userId={user.id}
                basePath={chatDoc?.filePath}
                chatId={chat?.id}
              />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="hover:bg-background hover:text-primary"
              onClick={() =>
                socket?.emit("dataroom_create_database", {
                  userId: user.id,
                  chatId: chat?.id,
                  defaultPath: chatDoc?.filePath,
                })
              }
            >
              <Database size={18} />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() =>
                createNewFolder(user.id, chat?.id, chatDoc?.filePath)
              }
              className="hover:bg-background hover:text-primary"
            >
              <FolderPlus size={18} className="sensitive-icon" />
            </Button>

            {chatDoc?.id && chat?.usersToChats && user.id === chat.userId && (
              <Collab
                owner={user}
                users={chat.usersToChats}
                chat={chat}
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
          </header>

          <div className="bg-background top-0 z-10">
            <div className="mb-2 flex flex-col gap-2">
              {docList.length > 0 && <Search />}
              <AddLink chatId={chat?.id} folder={chatDoc} />
            </div>
          </div>

          <div className="flex flex-col gap-px">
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
        </div>
      </main>
    </TriggerProvider>
  );
}
