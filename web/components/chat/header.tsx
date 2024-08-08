// import { Button } from "@/components/ui/button";
// import { Chat } from "@/types/common";

// import { cn } from "@/lib/utils";

// import {
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuTrigger,
// } from "@/components/ui/dropdown-menu";

// import { DropdownMenu } from "@radix-ui/react-dropdown-menu";
// import {
//   AudioWaveform,
//   FileClock,
//   MoreVertical,
//   SidebarIcon,
//   Trash2,
//   UserPlus2,
//   Wrench,
//   X,
// } from "lucide-react";
// import Link from "next/link";

// import { Alert } from "@/components/chat/alert";

// import { useSocket } from "@/lib/socket/client";
// import { Message, Model } from "@aleria/db";
// import { toast } from "sonner";

// interface Header {
//   chat?: Chat;
//   messages: Message[];
//   setMessages: (messages: Message[]) => void;
//   isLoading: boolean;
//   isVoiceActivated: boolean;
//   setVoiceActivated: (is: boolean) => void;
//   model?: Model;
//   setModel?: (model: Model) => void;
// }

// export function Header({
//   chat,
//   messages,
//   isLoading,
//   isVoiceActivated,
//   setVoiceActivated,
//   model,
//   setModel,
// }: Header) {
//   const { name, id } = chat || {};

//   const { socket } = useSocket();

//   // async function onClear() {
//   //   try {
//   //     const payload = {
//   //       event: "chat_cleared",
//   //       chatId: id,
//   //       payload: {
//   //         chatId: id,
//   //       },
//   //     };
//   //     socket?.emit?.("chat_cleared", payload);
//   //   } catch (err) {
//   //     console.log("error occured while clearing history: ", err);
//   //     throw err;
//   //   }
//   // }

//   async function onDelete() {
//     try {
//       const payload = {
//         event: "chat_deleted",
//         chatId: id,
//         payload: {
//           chatId: id,
//         },
//       };
//       socket?.emit("chat_deleted", payload);
//     } catch (err) {
//       console.log("error occured while clearing history: ", err);
//       throw err;
//     }
//   }

//   async function updateVoiceSetting() {
//     setVoiceActivated(!isVoiceActivated);
//   }

//   const copyToClipboard = async (text: string) => {
//     try {
//       await navigator.clipboard.writeText(text);
//     } catch (error) {
//       console.error("Failed to copy text: ", error);
//     }
//   };

//   const handleCopyClick = () => {
//     const port = window.location.port ? `:${window.location.port}` : "";
//     const joinLink = `${window.location.protocol}//${window.location.hostname}${port}/chats/${chat?.id}/join`;
//     copyToClipboard(joinLink);
//     toast.success("Invite link copied!");
//   };

//   return (
//     <div className="border-border/50 bg-background flex flex-row justify-between border-b px-4 py-1 backdrop-blur-md">
//       <div className="flex items-center justify-end gap-2">
//         <Button
//           asChild
//           size="icon"
//           variant="ghost"
//           className="-ml-2 flex md:hidden"
//         >
//           <Link href={"/chats"}>
//             <SidebarIcon size={20} />
//           </Link>
//         </Button>
//         <Link href={`/chats/${id}`}>
//           <h1 className="max-w-36 overflow-hidden text-ellipsis whitespace-nowrap text-lg font-bold md:max-w-max md:overflow-auto md:text-2xl">
//             {name}
//           </h1>
//         </Link>
//       </div>
//       <div className="flex flex-row items-center justify-end gap-1">
//         {model === "aleria" && (
//           <>
//             <Button size="sm" variant="ghost" onClick={handleCopyClick}>
//               <UserPlus2 size={16} className="md:mr-2" />
//               <span className="hidden md:block">Invite</span>
//             </Button>
//             <Button
//               size="sm"
//               variant="ghost"
//               onClick={() => updateVoiceSetting()}
//               className={cn(
//                 isVoiceActivated && "text-primary hover:text-primary",
//               )}
//             >
//               <AudioWaveform size={16} className="md:mr-2" />
//               <span className="hidden md:block">Voice</span>
//             </Button>
//             {/*{isWhitelisted && (*/}
//             {/*  <HeaderLink href={`/chats/${id}/stream`}>*/}
//             {/*    <Podcast size={16} className="md:mr-2" />*/}
//             {/*    <span className="hidden md:block">Streaming</span>*/}
//             {/*  </HeaderLink>*/}
//             {/*)}*/}
//             {/*<HeaderLink href={`/chats/${id}/dataroom`}>*/}
//             {/*  <Folder size={16} className="md:mr-2" />*/}
//             {/*  <span className="hidden md:block">Data</span>*/}
//             {/*</HeaderLink>*/}
//           </>
//         )}
//         <DropdownMenu modal={false}>
//           <DropdownMenuTrigger asChild>
//             <Button variant="ghost" size="sm" className="-mr-2">
//               <MoreVertical size={16} />
//             </Button>
//           </DropdownMenuTrigger>
//           <DropdownMenuContent align="end">
//             {model === "aleria" && (
//               <DropdownMenuItem asChild>
//                 <Link href={`/chats/${id}/edit`} className="flex items-center">
//                   <Wrench size={16} className="mr-2" />
//                   Customize
//                 </Link>
//               </DropdownMenuItem>
//             )}
//             <DropdownMenuItem asChild>
//               <Link href={`/logs/chatId:${id}`} className="flex items-center">
//                 <FileClock size={16} className="mr-2" />
//                 Inspect logs
//               </Link>
//             </DropdownMenuItem>
//             {messages && messages.length > 0 && (
//               <DropdownMenuItem
//                 onSelect={(e) => e.preventDefault()}
//                 disabled={isLoading}
//               >
//                 <Alert
//                   btn={
//                     <div className="flex items-center">
//                       <X size={16} className="mr-2" />
//                       Clear history
//                     </div>
//                   }
//                   title="Do you really want to clear chat?"
//                   onAccept={onClear}
//                 />
//               </DropdownMenuItem>
//             )}
//             <DropdownMenuItem
//               onSelect={(e) => e.preventDefault()}
//               disabled={isLoading}
//             >
//               <Alert
//                 btn={
//                   <button className="flex items-center">
//                     <Trash2 size={16} className="mr-2" />
//                     Delete chat
//                   </button>
//                 }
//                 title="Do you really want to delete this chat?"
//                 onAccept={async () => await onDelete()}
//               />
//             </DropdownMenuItem>
//           </DropdownMenuContent>
//         </DropdownMenu>
//       </div>
//     </div>
//   );
// }
