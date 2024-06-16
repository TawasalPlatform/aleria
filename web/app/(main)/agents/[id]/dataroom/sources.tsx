"use client";

import { ClearButton } from "@/app/(main)/agents/[id]/dataroom/clear-button";
import DocumentList from "@/app/(main)/agents/[id]/dataroom/document-list";
import {
  transformToHierarchyByParent,
  transformToHierarchyByPath,
} from "@/app/(main)/agents/[id]/dataroom/utils";
import { revalidateAgentDataroom } from "@/app/(main)/agents/actions";
import Search from "@/app/(main)/dataroom/search";
import { Upload } from "@/app/(main)/dataroom/upload";
import { Dropzone } from "@/components/ui/dropzone";
import { Separator } from "@/components/ui/separator";
import { useSocket } from "@/lib/chat/socket";
import { StrippedDoc } from "@aleria/db";
import { LegacyRef } from "react";
import { useDrop } from "react-dnd";

type Props = {
  activeDocs: StrippedDoc[];
  docList: StrippedDoc[];
  agentId: string;
  userId: string;
};

export function Sources({ activeDocs, docList, agentId, userId }: Props) {
  const socket = useSocket();

  socket.on("dataroom:uploaded", () => {
    revalidateAgentDataroom(agentId);
  });

  socket.on("dataroom:summarized", () => {
    revalidateAgentDataroom(agentId);
  });

  const [{ canDrop }, drop] = useDrop(() => ({
    accept: "doc",
    drop: () => ({ name: "Dustbin" }),
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop(),
    }),
  }));

  return (
    <section className="relative flex h-full grow flex-col">
      <div className="h-full overflow-y-auto pb-4">
        {docList.length > 0 && (
          <>
            <div
              className="bg-background hover-none:hidden sticky top-0 z-[9999] px-4 py-4"
              ref={drop as unknown as LegacyRef<HTMLDivElement>}
            >
              <Dropzone canDrop={canDrop}>
                Drag files here to add to agent
              </Dropzone>
            </div>

            {activeDocs.length > 0 && (
              <div className="mb-2">
                <div className="mb-1 mt-2 flex grow items-center justify-between px-4">
                  <h4 className="text-lg font-semibold">Selected</h4>
                  {activeDocs.length > 0 && <ClearButton agentId={agentId} />}
                </div>
                <div className="px-2 pr-4">
                  {transformToHierarchyByParent(activeDocs).map(
                    (node, index) => (
                      <DocumentList
                        active
                        key={index}
                        node={node}
                        agentId={agentId}
                      />
                    ),
                  )}
                </div>
              </div>
            )}

            <Separator className="hover-none:hidden bg-border/50 mb-2" />
          </>
        )}

        <div className="mb-2 flex items-center gap-2 px-4 pt-2">
          {docList.length > 0 && <Search />}
          <Upload withTitle={docList.length === 0} />
        </div>
        <div className="px-2 pr-4">
          {transformToHierarchyByPath(docList).map((node, index) => (
            <DocumentList
              key={index}
              node={node}
              agentId={agentId}
              userId={userId}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
