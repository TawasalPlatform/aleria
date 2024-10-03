"use client";

import { createNewFolder } from "@/app/(main)/dataroom/actions";
import { AddLink } from "@/app/(main)/dataroom/add-link";
import Search from "@/app/(main)/dataroom/search";
import { SourceList } from "@/app/(main)/dataroom/source-list";
import { Upload } from "@/app/(main)/dataroom/upload";
import { useLocalStorage } from "@/components/connecting";
import { HeaderTitle } from "@/components/header-title";
import { Button } from "@/components/ui/button";
import { revalidateDataroom } from "@/lib/chat/revalidate";
import { useSocket, useSocketOn } from "@/lib/socket/client";
import { copyToClipboard } from "@/lib/utils";
import { StrippedDoc } from "@aleria/db";
import { TriggerProvider } from "@trigger.dev/react";
import { Database, FolderPlus, UserPlus2 } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { transformToHierarchy } from "./utils";

type Props = {
  docList: StrippedDoc[];
  chatId?: string;
  userId: string;
};

export function Dataroom({ docList, chatId, userId }: Props) {
  const searchParams = useSearchParams();
  const params = new URLSearchParams(searchParams);
  const router = useRouter();
  const pathname = usePathname();
  const localStorage = useLocalStorage();

  const chat = docList.find(({ id }) => id === chatId);
  const folderContent = chatId
    ? docList.filter(({ id }) => id !== chatId)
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

  const handleCopyClick = () => {
    const port = window.location.port ? `:${window.location.port}` : "";
    const joinLink = `${window.location.protocol}//${window.location.hostname}${port}/dataroom/${chatId}/join`;
    copyToClipboard(joinLink);
    toast.success("Invite link copied!");
  };

  const basePath = [
    {
      href: "/dataroom",
      title: "dataroom",
      className: !chat?.id ? "inline-block" : "",
    },
  ];

  const paths = chat?.id ? [...basePath, { title: chat.name! }] : basePath;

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
            >
              <Upload
                userId={userId}
                defaultPath={chat?.filePath}
                chatId={chatId}
              />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="hover:bg-background hover:text-primary"
              onClick={() =>
                socket?.emit("dataroom_create_database", {
                  userId,
                  chatId,
                  defaultPath: chat?.filePath,
                })
              }
            >
              <Database size={18} />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => createNewFolder(userId, chatId, chat?.filePath)}
              className="hover:bg-background hover:text-primary"
            >
              <FolderPlus size={18} />
            </Button>

            {chat?.id && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleCopyClick()}
                className="hover:bg-background hover:text-blue-500"
              >
                <UserPlus2 size={18} />
              </Button>
            )}
          </header>

          <div className="bg-background top-0 z-10">
            <div className="mb-2 flex flex-col gap-2">
              {docList.length > 0 && <Search />}
              <AddLink chatId={chatId} folder={chat} />
            </div>
          </div>

          <div className="flex flex-col gap-px">
            {transformToHierarchy(
              filteredDocs().map((doc) => ({
                ...doc,
                filePath: doc.filePath.split("/").slice(1).join("/"),
              })),
            ).map((node, index) => (
              <SourceList
                key={index}
                node={node}
                chatId={chatId}
                userId={userId}
              />
            ))}
          </div>
        </div>
      </main>
    </TriggerProvider>
  );
}
