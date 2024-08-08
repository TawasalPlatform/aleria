"use client";

import { transformToHierarchy } from "@/app/(main)/chats/[id]/dataroom/utils";
import { revalidateChatDataroom } from "@/app/(main)/chats/actions";
import { createNewFolder, ingestUrls } from "@/app/(main)/dataroom/actions";
import { AdvancedDocList } from "@/app/(main)/dataroom/advanced-doclist";
import Search from "@/app/(main)/dataroom/search";
import { Upload } from "@/app/(main)/dataroom/upload";
import { Button } from "@/components/ui/button";
import {
  ContextMenuContent,
  ContextMenuItem,
} from "@/components/ui/context-menu";
import { Input, inputClassName } from "@/components/ui/input";
import { revalidateDataroom } from "@/lib/chat/revalidate";
import { useSocketOn } from "@/lib/socket/client";
import { cn, copyToClipboard } from "@/lib/utils";
import { StrippedDoc } from "@aleria/db";
import { ContextMenu, ContextMenuTrigger } from "@radix-ui/react-context-menu";
import {
  ChevronRight,
  FolderPlus,
  Link as LinkIcon,
  UserPlus2,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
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
  const currentFolder = docList.find(({ id }) => id === chatId);
  const folderContent = chatId
    ? docList.filter(({ id }) => id !== chatId)
    : docList;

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

  return (
    <main className="flex w-full justify-center pt-10 md:h-full md:flex-row md:gap-4">
      <div className="w-full pb-4 md:h-full">
        <header className="mb-2 flex items-center justify-between py-3 align-middle">
          {chatId ? (
            <>
              <h1 className="line-clamp-1 text-2xl font-semibold">
                <Link href={`/dataroom`} className="text-primary">
                  data room
                </Link>{" "}
                / {currentFolder?.name}
              </h1>
              <Button
                variant="ghost"
                size="sm"
                className="hover:bg-background rounded-full hover:text-blue-500"
                onClick={handleCopyClick}
              >
                <UserPlus2 size={16} />
              </Button>
            </>
          ) : (
            <h1 className="line-clamp-1 py-0.5 text-2xl font-semibold">
              <Link href={`/dataroom`} className="text-primary">
                data room
              </Link>
            </h1>
          )}
        </header>

        <div className="bg-background top-0 z-10">
          <div className="mb-2">{docList.length > 0 && <Search />}</div>
          <div className="mb-2 flex items-center gap-2">
            <form
              action={ingestUrls}
              className={cn(inputClassName, "flex items-center")}
            >
              <LinkIcon size={16} className="text-muted-foreground" />

              {chatId && <input type="hidden" name="chatId" value={chatId} />}
              <Input
                type="url"
                placeholder="add link"
                name="urls"
                required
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
            <Upload
              withTitle
              userId={userId}
              defaultPath={currentFolder?.name}
              chatId={chatId}
            />
          </div>
        </div>

        <ContextMenu>
          <ContextMenuTrigger>
            <div className="pb-32">
              {transformToHierarchy(
                filteredDocs().map((doc) => ({
                  ...doc,
                  filePath: doc.filePath.split("/").slice(1).join("/"),
                })),
                chatId,
              ).map((node, index) => (
                <AdvancedDocList
                  key={index}
                  node={node}
                  chatId={chatId}
                  userId={userId}
                />
              ))}
            </div>
          </ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem
              className="flex gap-2"
              onClick={() =>
                createNewFolder(userId, chatId, currentFolder?.name)
              }
            >
              <FolderPlus size={20} /> Create new folder
            </ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </div>
    </main>
  );
}
