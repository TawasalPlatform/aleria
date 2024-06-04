// "use client";

// import { useWhisper } from "@/app/(main)/agents/[id]/stream/use-whisper";
// import { Button } from "@/components/ui/button";
// import { cn } from "@/lib/utils";
// import { chunks } from "@aleria/db";
// // import { intervalToDuration } from "date-fns";
// import { Podcast } from "lucide-react";

// // function secondsToTimestamp(seconds: number): string {
// //   const milliseconds = Math.round(seconds * 1000);
// //   const duration = intervalToDuration({ start: 0, end: milliseconds });
// //
// //   const zeroPad = (num: number) => String(num).padStart(2, "0");
// //
// //   const formatted = `${zeroPad(duration.hours || 0)}:${zeroPad(duration.minutes || 0)}:${zeroPad(duration.seconds || 0)}`;
// //
// //   return formatted;
// // }

// export const Streaming = ({
//   agentId,
//   initChunks,
// }: {
//   agentId: string;
//   initChunks: (typeof chunks.$inferSelect)[];
// }) => {
//   const {
//     startRecording,
//     stopRecording,
//     micAvailable,
//     serverAvailable,
//     text,
//     chunks,
//   } = useWhisper(agentId, initChunks);

//   return (
//     <>
//       <div className="bg-none">
//         <Button
//           variant="ghost"
//           disabled={!serverAvailable}
//           className={cn(micAvailable && "animate-pulse text-primary")}
//           onClick={micAvailable ? stopRecording : startRecording}
//         >
//           <Podcast size={16} className="mr-2" />
//           {micAvailable ? "Stop streaming" : "Start streaming"}
//         </Button>
//       </div>
//       <div className="space-y-2 p-2 px-4 text-sm max-w-full max-h-full overflow-scroll">
//         {chunks.map(({ text, timestamp }) => (
//           <p key={String(timestamp + text)}>{text}</p>
//         ))}
//       </div>
//       <p className="animate-pulse">{text}</p>
//     </>
//   );
// };
