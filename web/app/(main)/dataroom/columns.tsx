"use client";

import { Doc } from "@aleria/db";
import { ColumnDef } from "@tanstack/react-table";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { format, formatDistance } from "date-fns";
import { FileIcon, FolderIcon } from "lucide-react";

export const columns: ColumnDef<Partial<Doc>>[] = [
  {
    accessorKey: "name",
    header: () => <div className="text-left">Name</div>,
    cell: ({ row }) => {
      return (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger>
              <div className="truncate line-clamp-1 text-left gap-2 flex items-center">
                {row.original.kind === "folder" && <FolderIcon size={16} />}
                {row.original.kind === "file" && <FileIcon size={16} />}{" "}
                {row.getValue("name")}
              </div>
            </TooltipTrigger>
            <TooltipContent className="whitespace-pre-wrap max-w-[500px]">
              <div>{row.getValue("name")}</div>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    },
  },

  {
    accessorKey: "createdAt",
    header: () => <div className="w-32 text-left">Uploaded at</div>,
    cell: ({ row }) => {
      return (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger className="w-fit">
              {formatDistance(new Date(row.getValue("createdAt")), Date.now(), {
                addSuffix: true,
              })}
            </TooltipTrigger>
            <TooltipContent>
              {format(
                new Date(row.getValue("createdAt")),
                "yyyy-MM-dd HH:mm:ss",
              )}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    },
  },
  {
    accessorKey: "summary",
    header: "Summary",
    cell: ({ row }) => {
      return (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger className="">
              <div className="whitespace-pre-wrap line-clamp-2 text-left">
                {row.getValue("summary")}
              </div>
            </TooltipTrigger>
            <TooltipContent className="whitespace-pre-wrap max-w-[500px] max-h-80 overflow-y-auto">
              {row.getValue("summary")}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    },
  },
];
