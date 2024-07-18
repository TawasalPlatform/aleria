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
import { Input, inputClassName } from "@/components/ui/input";
import { useSocketOn } from "@/lib/socket/client";
import { cn } from "@/lib/utils";
import { StrippedDoc } from "@aleria/db";
import { filter } from "lodash";
import { ChevronRight, Link } from "lucide-react";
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
    <section className="flex h-full grow flex-col overflow-y-auto md:flex-row md:gap-4">
      <div className="h-full overflow-y-auto pb-4 md:basis-2/5">
        <div className="bg-background top-0 z-10 pb-1">
          <header className="mb-4">
            <h2 className="mb-1 text-xl font-medium">Sources</h2>
            <p className="text-muted-foreground/50 text-sm">
              Add Sources by drag and drop from Dataroom
            </p>
          </header>

          <div className="mb-2 flex items-center gap-2 pt-1">
            {docList.length > 0 && <Search />}
            <Upload withTitle={docList.length === 0} userId={userId} />
          </div>

          <div className="mb-2">
            <form
              action={ingestUrls}
              className={cn(inputClassName, "flex items-center")}
            >
              <Link size={16} className="text-muted-foreground" />

              {workspaceId && (
                <input type="hidden" name="workspaceId" value={workspaceId} />
              )}
              {agentId && (
                <input type="hidden" name="agentId" value={agentId} />
              )}
              <Input
                type="url"
                placeholder="add link"
                name="urls"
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

        <div className="pb-32">
          {transformToHierarchyByPath(
            filteredDocs().map((doc) => ({
              ...doc,
              filePath: doc.filePath.split("/").slice(1).join("/"),
            })),
          )
            .filter(
              (doc) => filter(activeDocs, ["id", doc.doc.id]).length === 0,
            )
            .map((node, index) => (
              <DocumentList
                key={index}
                node={node}
                workspaceId={workspaceId}
                agentId={agentId}
              />
            ))}
        </div>
      </div>

      <div className="pr-1 md:basis-3/5">
        {docList.length > 0 && (
          <>
            <div
              className="hover-none:hidden py-2"
              ref={drop as unknown as LegacyRef<HTMLDivElement>}
            >
              <header className="mb-4">
                <h2 className="mb-1 text-xl font-medium">Selected</h2>
                <p className="text-muted-foreground/50 text-sm">
                  Selected sources that can be used in plan and execution
                </p>
              </header>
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
                          agentId={agentId}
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
      </div>
    </section>
  );
}
