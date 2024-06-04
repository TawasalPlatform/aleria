// import { getSummaries } from "@/app/(main)/agents/[id]/stream/actions";
// import { WhisperChunk } from "@/app/(main)/agents/[id]/stream/use-whisper";
// import { MessageBox } from "@/components/chat/message";
// import { ScrollArea } from "@/components/ui/scroll-area";
// import { useEffect, useState } from "react";

// import Markdown from "react-markdown";
// import remarkGfm from "remark-gfm";

// import { extractResponseWithoutActions } from "@/lib/extractJsonFields";

// export const Reflection = ({
//   agentId,
//   chunks,
// }: {
//   agentId: string;
//   chunks: WhisperChunk[];
// }) => {
//   const [summaries, setSummaries] = useState<any>();

//   useEffect(() => {
//     (async () => {
//       const summaries = await getSummaries(agentId);

//       setSummaries(summaries);
//     })();
//   }, [chunks, agentId]);

//   return (
//     <div className="flex flex-col w-full overflow-y-auto h-full">
//       <header className="border-b border-border/50 dark:border-border/30 py-1">
//         <h3 className="text-lg font-semibold text-center">Reflectia</h3>
//       </header>
//       <ScrollArea className="flex flex-col">
//         <div className="px-4 pt-2 space-y-2 grow flex flex-col justify-end">
//           {summaries?.map(({ role, content }: any, index: number) => {
//             return (
//               <>
//                 {/*<Tools tools={tools} />*/}
//                 <MessageBox role={role} key={index}>
//                   <Markdown key={index} remarkPlugins={[remarkGfm]}>
//                     {extractResponseWithoutActions(content)}
//                   </Markdown>
//                 </MessageBox>
//               </>
//             );
//           })}
//         </div>
//       </ScrollArea>
//     </div>
//   );
// };
