import { getSummaries } from "@/app/(main)/agents/[id]/stream/actions";
import { WhisperChunk } from "@/app/(main)/agents/[id]/stream/use-whisper";
import { MessageBox } from "@/components/chat/message";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useEffect, useState } from "react";

import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { extractResponseWithoutActions } from "@/lib/extractJsonFields";

export const Reflection = ({
  agentId,
  chunks,
}: {
  agentId: string;
  chunks: WhisperChunk[];
}) => {
  const [summaries, setSummaries] = useState<any>();

  useEffect(() => {
    (async () => {
      const summaries = await getSummaries(agentId);

      setSummaries(summaries);
    })();
  }, [chunks, agentId]);

  return (
    <div className="flex h-full w-full flex-col overflow-y-auto">
      <header className="border-border/50 dark:border-border/30 border-b py-1">
        <h3 className="text-center text-lg font-semibold">Reflectia</h3>
      </header>
      <ScrollArea className="flex flex-col">
        <div className="flex grow flex-col justify-end space-y-2 px-4 pt-2">
          {summaries?.map(({ role, content }: any, index: number) => {
            return (
              <>
                {/*<Tools tools={tools} />*/}
                <MessageBox role={role} key={index}>
                  <Markdown key={index} remarkPlugins={[remarkGfm]}>
                    {extractResponseWithoutActions(content)}
                  </Markdown>
                </MessageBox>
              </>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
};
