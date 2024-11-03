"use client";

import { ingestUrls } from "@/app/(main)/dataroom/actions";
import { AddLink } from "@/app/(main)/dataroom/add-link";
import Search from "@/app/(main)/dataroom/search";
import { SourceItem } from "@/app/(main)/dataroom/source-item";
import { Upload } from "@/app/(main)/dataroom/upload";
import { transformToHierarchy } from "@/app/(main)/dataroom/utils";
import {
  revalidateChatDataroom,
  revalidateWsSources,
} from "@/app/(main)/notes/actions";
import { useLocalStorage } from "@/components/connecting";
import { Button } from "@/components/ui/button";
import { Dropzone } from "@/components/ui/dropzone";
import { Input, inputClassName } from "@/components/ui/input";
import { useTranslations } from "@/i18n/provider";
import { useSocketOn } from "@/lib/socket/client";
import { cn } from "@/lib/utils";
import { StrippedDoc } from "@aleria/db";
import { TriggerProvider } from "@trigger.dev/react";
import { filter } from "lodash";
import { ChevronRight, Link } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { LegacyRef } from "react";
import { useDrop } from "react-dnd";

type Props = {
  activeDocs: StrippedDoc[];
  docList: StrippedDoc[];
  chatId?: string;
  workspaceId?: string;
  userId: string;
  viewOnly?: boolean;
};

export function Sources({
  activeDocs,
  docList,
  chatId,
  workspaceId,
  userId,
  viewOnly,
}: Props) {
  const t = useTranslations();
  const searchParams = useSearchParams();
  const params = new URLSearchParams(searchParams);
  const localStorage = useLocalStorage();
  const baseIp = localStorage?.getItem("baseIp");

  const triggerUrl = baseIp
    ? `http://${baseIp}:3030`
    : process.env.NEXT_PUBLIC_TRIGGER_API_URL!;

  useSocketOn("dataroom_uploaded", () => {
    if (chatId) {
      revalidateChatDataroom(chatId);
    }
    if (workspaceId) {
      revalidateWsSources(workspaceId);
    }
  });

  useSocketOn("dataroom_summarized", () => {
    if (chatId) {
      revalidateChatDataroom(chatId);
    }
    if (workspaceId) {
      revalidateWsSources(workspaceId);
    }
  });

  const [{ canDrop }, drop] = useDrop(() => ({
    accept: "doc",
    drop: () => ({ name: "Dustbin" }),
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop(),
    }),
  }));

  const filteredDocs = () => {
    const search = params.get("search")?.toLowerCase();

    if (search) {
      return docList.filter(({ name }) =>
        name?.toLowerCase()?.includes(search),
      );
    } else {
      return docList;
    }
  };

  return (
    <section className="flex h-full grow flex-col overflow-y-auto md:flex-row md:gap-4">
      {!viewOnly && (
        <div className="overflow-y-auto pb-4 md:basis-1/3">
          <div className="top-0 z-10 pb-1">
            <header className="mb-4">
              <h2 className="mb-1 text-xl font-medium">
                {t.workspaces.create.sourcesTitle}
              </h2>
              <p className="text-muted-foreground/50 text-xs">
                {t.workspaces.create.sourcesMessage}
              </p>
            </header>

            <Upload
              size="sm"
              className="hover:bg-secondary/40 mb-2"
              labelClassName="justify-start"
              withTitle
              userId={userId}
            />

            {docList.length > 0 && (
              <div className="mb-2">
                <Search />
              </div>
            )}

            {!viewOnly && (
              <section className="mb-2 items-center justify-center gap-1">
                <AddLink />
              </section>
            )}
            <div className="mb-2">
              <form
                action={ingestUrls}
                className={cn(inputClassName, "flex items-center")}
              >
                <Link size={16} className="text-muted-foreground" />

                {workspaceId && (
                  <input type="hidden" name="workspaceId" value={workspaceId} />
                )}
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
            </div>
          </div>

          <TriggerProvider
            publicApiKey={process.env.NEXT_PUBLIC_TRIGGER_PUBLIC_API_KEY!}
            apiUrl={triggerUrl}
          >
            <div className="pb-32">
              {transformToHierarchy(
                filteredDocs().map((doc) => ({
                  ...doc,
                  filePath: doc.filePath.split("/").slice(1).join("/"),
                })),
              )
                .filter(
                  (doc) => filter(activeDocs, ["id", doc.doc.id]).length === 0,
                )
                .map((node, index) => (
                  <SourceItem
                    key={index}
                    node={node}
                    chatId={chatId}
                    userId={userId}
                    preview
                  />
                ))}
            </div>
          </TriggerProvider>
        </div>
      )}

      <div className="pr-1 md:basis-2/3">
        {docList.length > 0 && (
          <>
            <div
              className="hover-none:hidden pb-2"
              ref={drop as unknown as LegacyRef<HTMLDivElement>}
            >
              <header className="mb-4">
                <h2 className="mb-1 text-xl font-medium">
                  {viewOnly
                    ? t.workspaces.sources.sources
                    : t.workspaces.sources.selected}
                </h2>
                {!viewOnly && (
                  <p className="text-muted-foreground/50 text-xs">
                    {t.workspaces.sources.selectedTitle}
                  </p>
                )}
              </header>
              <TriggerProvider
                publicApiKey={process.env.NEXT_PUBLIC_TRIGGER_PUBLIC_API_KEY!}
                apiUrl={triggerUrl}
              >
                <Dropzone canDrop={canDrop && !viewOnly}>
                  {activeDocs?.length > 0 ? (
                    <div className="mb-2 w-full">
                      {transformToHierarchy(
                        activeDocs.map((doc) => ({
                          ...doc,
                          filePath: doc.filePath.split("/").slice(1).join("/"),
                        })),
                      ).map((node, index) => (
                        <SourceItem
                          key={index}
                          node={node}
                          chatId={chatId}
                          userId={userId}
                          preview
                          active
                        />
                      ))}
                    </div>
                  ) : (
                    !viewOnly && (
                      <h1 className="my-auto w-full px-2 text-center text-xl font-semibold">
                        {t.workspaces.sources.dragTitle}
                      </h1>
                    )
                  )}
                </Dropzone>
              </TriggerProvider>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
