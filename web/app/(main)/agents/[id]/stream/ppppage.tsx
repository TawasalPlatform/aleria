// import { getChunks } from "@/app/(main)/agents/[id]/stream/actions";
// import { Streaming } from "@/app/(main)/agents/[id]/stream/streaming";
// import { Button } from "@/components/ui/button";
// import { X } from "lucide-react";
// import Link from "next/link";

// export default async function Stream({ params }: { params: { id: string } }) {
//   const initChunks = await getChunks(params.id);

//   return (
//     <div className="h-screen basis-[420px] border-l border-border/50 dark:border-border/30 grow absolute md:static flex-col z-50 md:z-0 bg-background top-0 bottom-0 right-0 left-0">
//       <main className="flex flex-col h-full">
//         <header className="flex items-center justify-between border-b border-border/50 dark:border-border/30 py-1 pl-4 pr-1">
//           <h3 className="text-lg font-semibold">Transcript</h3>

//           <Button variant="ghost" size="sm" asChild>
//             <Link href={`/agents/${params.id}`}>
//               <X size={16} />
//             </Link>
//           </Button>
//         </header>

//         <Streaming agentId={params.id} initChunks={initChunks} />
//       </main>
//     </div>
//   );
// }
