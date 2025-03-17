// import { PopoverContent } from "@/components/ui/popover";
// import { Popover, PopoverTrigger } from "@radix-ui/react-popover";
//
// export const Cite = ({
//   source,
// }: {
//   source: { name: string; snippet: string; link: string };
// }) => {
//   return (
//     <span className="inline-block w-4">
//       <Popover>
//         <PopoverTrigger asChild>{source.name}</PopoverTrigger>
//         <PopoverContent
//           align={"start"}
//           className="flex max-w-(--breakpoint-md) flex-col gap-2 bg-white text-xs shadow-transparent ring-4 ring-zinc-50"
//         >
//           <div className="overflow-hidden text-ellipsis whitespace-nowrap font-medium">
//             {source.name}
//           </div>
//           <div className="flex gap-4">
//             {source.primaryImageOfPage?.thumbnailUrl && (
//               <div className="flex-none">
//                 <img
//                   className="h-16 w-16 rounded"
//                   width={source.primaryImageOfPage?.width}
//                   height={source.primaryImageOfPage?.height}
//                   src={source.primaryImageOfPage?.thumbnailUrl}
//                 />
//               </div>
//             )}
//             <div className="flex-1">
//               <div className="line-clamp-4 break-words text-zinc-500">
//                 {source.snippet}
//               </div>
//             </div>
//           </div>
//
//           <div className="flex items-center gap-2">
//             <div className="flex-1 overflow-hidden">
//               <div className="text-primary overflow-hidden text-ellipsis whitespace-nowrap">
//                 <a title={source.name} href={source.link} target="_blank">
//                   {source.link}
//                 </a>
//               </div>
//             </div>
//             <div className="relative flex flex-none items-center">
//               <img
//                 className="h-3 w-3"
//                 alt={source.link}
//                 src={`https://www.google.com/s2/favicons?domain=${source.link}&sz=${16}`}
//               />
//             </div>
//           </div>
//         </PopoverContent>
//       </Popover>
//     </span>
//   );
// };
