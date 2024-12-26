"use client";

import { Alert } from "@/components/chat/alert";
import { HeaderTitle } from "@/components/header-title";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTranslations } from "@/i18n/provider";
import { cn } from "@/lib/utils";
import { Workspace } from "@aleria/db";
import {
  Ban,
  Check,
  GanttChart,
  GemIcon,
  Link as LinkIcon,
  Loader2,
  MoreVertical,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { deleteWorkspace, makeStrategy } from "./actions";
import { handleCopyClick } from "./copy-link";

export const pendingBadge = (
  <span className="relative ms-2 flex h-2.5 w-2.5 items-center justify-center">
    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75"></span>
    <span className="relative inline-flex h-2 w-2 rounded-full bg-blue-500"></span>
  </span>
);

const IconByStatus = {
  pending: pendingBadge,
  planning: <GanttChart size={18} />,
  completed: <Check className="text-primary" size={18} />,
  failed: <Ban size={18} />,
  executing: <Loader2 size={18} className="text-primary animate-spin" />,
} as const;

export function PinnedWorkspaces({ workspaces }: { workspaces: Workspace[] }) {
  const t = useTranslations();

  return (
    <div className="scrollbar-hide h-full overflow-y-auto md:w-2/5">
      <header className="bg-background sticky top-0 z-10">
        <HeaderTitle paths={[{ title: "pinned" }]} className="pb-6" />
      </header>
      <div className="scrollbar-hide mb-6 grid w-full grid-cols-1 gap-2 overflow-y-auto">
        {workspaces.map((workspace) => (
          <Link
            href={`/workspaces/${workspace.id}`}
            key={workspace.id}
            className={cn(
              "hover:border-primary bg-muted/50 group rounded-lg border border-transparent p-4",
            )}
          >
            <div className="flex items-center justify-between">
              <div className="flex flex-row items-center gap-2">
                <h3 className="group-hover:text-primary line-clamp-1 text-lg font-medium">
                  {workspace.name}
                </h3>
                {workspace.status && IconByStatus[workspace.status]}
              </div>

              <div className="flex gap-1">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      size="icon"
                      variant="ghost-primary"
                      className="hover:bg-background hover:text-primary"
                    >
                      <MoreVertical size={18} />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {workspace.status === "completed" && (
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopyClick("public", workspace.id);
                        }}
                      >
                        <LinkIcon size={16} className="mr-2" />{" "}
                        {t.copyPublicLink}
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation();
                      }}
                      onSelect={(e) => e.preventDefault()}
                    >
                      <Alert
                        btn={
                          <button className="flex items-center">
                            <GemIcon size={16} className="mr-2" />
                            {t.saveAsStrategy}
                          </button>
                        }
                        title={t.saveAsTemplateTitle}
                        desc={t.saveAsTemplateDesc}
                        onAccept={async () => await makeStrategy(workspace.id)}
                      />
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation();
                      }}
                      onSelect={(e) => e.preventDefault()}
                    >
                      <Alert
                        btn={
                          <button className="flex items-center">
                            <Trash2 size={16} className="mr-2" />
                            {t.deleteWorkspace}
                          </button>
                        }
                        title={t.deleteWorkspaceTitle}
                        onAccept={async () =>
                          await deleteWorkspace(workspace.id)
                        }
                      />
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            <p className="text-muted-foreground mb-1 line-clamp-2 text-sm">
              {workspace.prompt}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
