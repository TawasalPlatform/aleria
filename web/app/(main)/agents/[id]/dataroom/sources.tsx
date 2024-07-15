"use client";

import { DocumentList } from "@/app/(main)/agents/[id]/dataroom/document-list";
import {
  transformToHierarchyByParent,
  transformToHierarchyByPath,
} from "@/app/(main)/agents/[id]/dataroom/utils";
import {
  revalidateAgentDataroom,
  revalidateWsSources,
} from "@/app/(main)/agents/actions";
import { ingestUrls } from "@/app/(main)/dataroom/actions";
import Search from "@/app/(main)/dataroom/search";
import { Upload } from "@/app/(main)/dataroom/upload";
import { Button } from "@/components/ui/button";
import { Dropzone } from "@/components/ui/dropzone";
import { Input } from "@/components/ui/input";
import { useSocketOn } from "@/lib/socket/client";
import { StrippedDoc } from "@aleria/db";
import { ChevronRight } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { LegacyRef } from "react";
import { useDrop } from "react-dnd";

type Props = {
  activeDocs: StrippedDoc[];
  docList: StrippedDoc[];
  agentId?: string;
  workspaceId?: string;
  userId: string;
};

export function Sources({
  activeDocs,
  docList,
  agentId,
  workspaceId,
  userId,
}: Props) {
  const searchParams = useSearchParams();
  const params = new URLSearchParams(searchParams);

  useSocketOn("dataroom_uploaded", () => {
    if (agentId) {
      revalidateAgentDataroom(agentId);
    }
    if (workspaceId) {
      revalidateWsSources(workspaceId);
    }
  });

  useSocketOn("dataroom_summarized", () => {
    if (agentId) {
      revalidateAgentDataroom(agentId);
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
    <section className="flex h-full grow flex-col overflow-y-auto">
      <div className="h-full overflow-y-auto pb-4">
        <div className="bg-background sticky top-0 z-10 pb-1">
          {docList.length > 0 && (
            <>
              <div
                className="hover-none:hidden px-3 py-2"
                ref={drop as unknown as LegacyRef<HTMLDivElement>}
              >
                <h4 className="px-2 text-lg font-semibold">Selected</h4>
                <Dropzone canDrop={canDrop}>
                  {activeDocs?.length > 0 ? (
                    <div className="mb-2 w-full">
                      {transformToHierarchyByParent(activeDocs).map(
                        (node, index) => (
                          <DocumentList
                            active
                            key={index}
                            node={node}
                            workspaceId={workspaceId}
                          />
                        ),
                      )}
                    </div>
                  ) : (
                    <h1 className="my-auto w-full px-2 text-center text-xl font-semibold">
                      Drag sources here to add to context
                    </h1>
                  )}
                </Dropzone>
              </div>
            </>
          )}

          <div className="mb-1 flex items-center gap-2 px-3 pt-1">
            {docList.length > 0 && <Search />}
            <Upload withTitle={docList.length === 0} userId={userId} />
          </div>

          <form
            action={ingestUrls}
            className="mb-1 flex items-center gap-2 px-3 pt-1"
          >
            {workspaceId && (
              <input type="hidden" name="workspaceId" value={workspaceId} />
            )}
            {agentId && <input type="hidden" name="agentId" value={agentId} />}
            <Input type="url" placeholder="add link" name="urls" size={20} />
            <Button
              type="submit"
              variant="ghost"
              className="hover:text-primary pl-1 pr-0 hover:bg-transparent"
            >
              <ChevronRight size={20} />
            </Button>
          </form>
        </div>

        <div className="px-2 pb-32 pr-4">
          {transformToHierarchyByPath(
            filteredDocs().map((doc) => ({
              ...doc,
              filePath: doc.filePath.split("/").slice(1).join("/"),
            })),
          ).map((node, index) => (
            <DocumentList key={index} node={node} workspaceId={workspaceId} />
          ))}
        </div>
      </div>
    </section>
  );
}
