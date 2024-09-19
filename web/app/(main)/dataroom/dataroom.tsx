"use client";

import { transformToHierarchy } from "@/app/(main)/chats/[id]/dataroom/utils";
import { revalidateChatDataroom } from "@/app/(main)/chats/actions";
import { createNewFolder, ingestUrls } from "@/app/(main)/dataroom/actions";
import { AdvancedDocList } from "@/app/(main)/dataroom/advanced-doclist";
import Search from "@/app/(main)/dataroom/search";
import { Upload } from "@/app/(main)/dataroom/upload";
import { HeaderTitle } from "@/components/header-title";
import { Button } from "@/components/ui/button";
import {
  ContextMenuContent,
  ContextMenuItem,
} from "@/components/ui/context-menu";
import { Input, inputClassName } from "@/components/ui/input";
import { revalidateDataroom } from "@/lib/chat/revalidate";
import { useSocket, useSocketOn } from "@/lib/socket/client";
import { cn, copyToClipboard } from "@/lib/utils";
import { StrippedDoc } from "@aleria/db";
import { ContextMenu, ContextMenuTrigger } from "@radix-ui/react-context-menu";
import { TriggerProvider } from "@trigger.dev/react";
import {
  ChevronRight,
  Database,
  FolderPlus,
  LinkIcon,
  UserPlus2,
} from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useRef } from "react";
import { toast } from "sonner";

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

  const chat = docList.find(({ id }) => id === chatId);
  const folderContent = chatId
    ? docList.filter(({ id }) => id !== chatId)
    : docList;

  const baseIp = localStorage.getItem("baseIp");

  const triggerUrl = baseIp
    ? `http://${baseIp}:3030`
    : process.env.NEXT_PUBLIC_TRIGGER_API_URL!;

  const { socket } = useSocket();

  useSocketOn("dataroom_uploaded", () => {
    if (chatId) {
      revalidateChatDataroom(chatId);
    } else {
      revalidateDataroom();
    }
  });

  useSocketOn("dataroom_summarized", () => {
    if (chatId) {
      revalidateChatDataroom(chatId);
    } else {
      revalidateDataroom();
    }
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

  const inputRef = useRef<HTMLInputElement>(null);

  const addUrl = (formData: FormData) => {
    if (inputRef.current) {
      inputRef.current.value = "";
      inputRef.current.focus();
    }
    if (chat) {
      formData.append("defaultPath", chat?.filePath);
    }
    ingestUrls(formData);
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
          <header className="flex items-center justify-between align-middle md:mb-2 md:pb-2">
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
            <div className="mb-2">{docList.length > 0 && <Search />}</div>
            <div className="mb-2 flex items-center gap-2">
              <form
                action={addUrl}
                className={cn(inputClassName, "flex items-center")}
              >
                <LinkIcon size={16} className="text-muted-foreground" />

                {chatId && <input type="hidden" name="chatId" value={chatId} />}
                <Input
                  type="url"
                  placeholder="add link"
                  name="urls"
                  required
                  ref={inputRef}
                  className="rounded-xl border-none bg-transparent text-base focus-visible:ring-0 focus-visible:ring-offset-0"
                />
                <Button
                  type="submit"
                  variant="ghost"
                  className="hover:text-primary pl-1 pr-0 hover:bg-transparent"
                >
                  <ChevronRight size={16} />
                </Button>
              </form>
            </div>
          </div>

          <ContextMenu>
            <ContextMenuTrigger>
              {transformToHierarchy(
                filteredDocs().map((doc) => ({
                  ...doc,
                  filePath: doc.filePath.split("/").slice(1).join("/"),
                })),
              ).map((node, index) => (
                <AdvancedDocList
                  key={index}
                  node={node}
                  chatId={chatId}
                  userId={userId}
                />
              ))}
            </ContextMenuTrigger>
            <ContextMenuContent>
              <ContextMenuItem
                className="flex gap-2"
                onClick={() => createNewFolder(userId, chatId, chat?.filePath)}
              >
                <FolderPlus size={20} /> Create new folder
              </ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
        </div>
      </main>
    </TriggerProvider>
  );
}
