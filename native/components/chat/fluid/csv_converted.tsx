// import { Button } from "@/components/ui/button";
// import { ChartNoAxesGanttIcon, GalleryHorizontalEndIcon } from "lucide-react";
// import Link from "next/link";

// export const csv_converted = ({
//   fileName,
//   docId,
//   chatId,
// }: {
//   fileName: string;
//   docId: string;
//   chatId?: string;
// }) => {
//   const href = chatId ? `/dataroom/${chatId}` : "/dataroom";

//   return (
//     <div className="max-w-[665px] rounded-sm px-3">
//       <div className="-mr-4 mb-2 flex items-center justify-between gap-2">
//         <h3 className="text-xl font-semibold">
//           {fileName.substring(0, 18)}..{fileName.slice(-4)} converted to{" "}
//           <span className="text-primary">aleria table</span>
//         </h3>
//       </div>

//       <ul className="flex gap-2">
//         <Button variant="outline" asChild>
//           <Link href={href} className="flex gap-1">
//             <ChartNoAxesGanttIcon className="text-muted-foreground" size={20} />{" "}
//             explore in dataroom
//           </Link>
//         </Button>
//         <Button variant="outline" asChild>
//           <Link href="/workspaces" className="flex gap-1">
//             <GalleryHorizontalEndIcon
//               className="text-muted-foreground"
//               size={20}
//             />{" "}
//             run new workspace
//           </Link>
//         </Button>
//       </ul>
//     </div>
//   );
// };
