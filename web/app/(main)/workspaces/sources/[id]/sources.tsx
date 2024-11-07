"use client";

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
import { Dropzone } from "@/components/ui/dropzone";
import { useTranslations } from "@/i18n/provider";
import { useSocketOn } from "@/lib/socket/client";
import { StrippedDoc } from "@aleria/db";
import { filter } from "lodash";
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
    <section className="flex grow flex-col md:flex-row md:gap-4">
      {!viewOnly && (
        <div className="md:basis-1/3">
          <div className="pb-1">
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
              userId={userId}
            >
              upload files
            </Upload>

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
          </div>

          <div className="overflow-y-auto pb-32">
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
        </div>
      )}

      <div className="grow pb-32 md:basis-2/3">
        {docList.length > 0 && (
          <>
            <div
              className="hover-none:hidden flex h-full flex-col pb-32"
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
              <Dropzone className="grow" canDrop={canDrop && !viewOnly}>
                {activeDocs?.length > 0
                  ? transformToHierarchy(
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
                    ))
                  : !viewOnly && (
                      <h1 className="px-2 pt-20 text-center text-xl font-semibold">
                        {t.workspaces.sources.dragTitle}
                      </h1>
                    )}
              </Dropzone>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
