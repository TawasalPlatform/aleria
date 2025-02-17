"use client";

import { pinWorkspace } from "@/app/(main)/workspaces/actions";
import { HeaderTitle } from "@/components/header-title";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTranslations } from "@/i18n/provider";
import { revalidate } from "@/lib/chat/revalidate";
import { useSocketOn } from "@/lib/socket/client";
import { cn } from "@/lib/utils";
import { Message, Step, User, Workspace } from "@aleria/db";
import { formatDuration, intervalToDuration } from "date-fns";
import {
  Ban,
  Check,
  ChevronRight,
  GanttChart,
  Loader2,
  Plus,
  Star,
  StarOff,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Markdown from "react-markdown";
import { MessageBox } from "./[id]/message-box";
import { Plan } from "./[id]/plan";
import { PinnedWorkspaces } from "./pinned-workspaces";

function getContentWithoutFunctionCall(content: string) {
  const pattern = /<functioncall>[\s\S]*?<\/functioncall>/g;

  return content.replace(pattern, "");
}

const IconByStatus = {
  pending: <ChevronRight size={22} />,
  planning: <GanttChart size={22} />,
  completed: <></>,
  failed: <Ban size={22} />,
  executing: <Loader2 size={22} className="text-primary animate-spin" />,
} as const;

export function Workspaces({
  user,
  workspaces,
}: {
  user: User;
  workspaces: (Workspace &
    Partial<Message> & { steps: Step[]; isPinned: boolean | null })[];
}) {
  const router = useRouter();
  const t = useTranslations();

  const groupedWorkspaces = workspaces;
  const pinned = workspaces.filter(({ isPinned }) => !!isPinned);

  const handleCreateWorkspace = () => {
    router.push("/workspaces/create");
  };

  useSocketOn("workspace_completed", () => {
    revalidate("/workspaces");
  });

  return (
    <div className="flex h-[calc(100vh-40px)] flex-col md:container md:gap-2 md:px-4">
      <main className="flex grow flex-col gap-2 overflow-visible md:flex-row md:overflow-auto">
        <div className="bg-background z-0 flex grow flex-col px-4 md:basis-2/3 md:px-0">
          <header className="bg-background fixed top-[40px] z-10 flex flex-row items-center justify-between md:sticky md:top-0">
            <HeaderTitle
              paths={[
                {
                  title: t.workspaces,
                  href: "/workspaces",
                  className: "inline-block mr-2 md:mr-0",
                },
                {
                  title: t.templates,
                  href: "/workspaces/templates",
                  className: "text-foreground inline-block",
                },
              ]}
            />
            <Button
              variant="ghost-primary"
              onClick={handleCreateWorkspace}
              className="gap-1"
            >
              <Plus size={20} />
              {t.addNewWorkspace}
            </Button>
          </header>
          <div className="flex flex-col gap-10 overflow-y-auto pb-10 pt-2 md:pt-0">
            {groupedWorkspaces.map(
              (workspace) =>
                workspace && (
                  <WorkspaceItem
                    key={workspace.id}
                    user={user}
                    workspace={workspace}
                  />
                ),
            )}
          </div>
        </div>

        <div className="bg-muted/50 hidden h-auto w-px md:block" />

        <PinnedWorkspaces workspaces={pinned} />
      </main>
    </div>
  );
}

const WorkspaceItem = ({
  user,
  workspace,
}: {
  user: User;
  workspace: Workspace &
    Partial<Message> & { steps: Step[]; isPinned: boolean | null };
}) => {
  const t = useTranslations();

  const icon = workspace.status ? IconByStatus[workspace.status] : null;
  const isShared = user.id !== workspace?.userId;

  return (
    <li className="flex flex-col">
      <div className="group mb-3 flex flex-row items-center">
        <Link
          href={`/workspaces/${workspace.id}`}
          className={
            "flex flex-col justify-between md:flex-row md:items-center"
          }
        >
          <div className="group flex flex-row items-center">
            <h3
              className={cn(
                "hover:text-primary flex items-center gap-2 text-4xl font-semibold",
              )}
            >
              {workspace.name}
              <span className="mt-1">{icon}</span>
              {isShared && (
                <Badge
                  className="mx-1 flex justify-end font-normal md:visible"
                  variant="outline"
                >
                  {t.shared}
                </Badge>
              )}
            </h3>
          </div>
        </Link>
        <Button
          variant="ghost-primary"
          size="icon"
          className="group-hover:text-text ml-2 mt-1 h-6 w-7 rounded-full opacity-0 hover:bg-transparent hover:text-yellow-500 group-hover:opacity-100"
          onClick={async () =>
            await pinWorkspace(workspace.id, !workspace.isPinned)
          }
        >
          {workspace.isPinned ? <StarOff size={22} /> : <Star size={22} />}
        </Button>
      </div>

      {workspace.result && workspace.executeStart && workspace.executeEnd && (
        <p className="flex items-center gap-1 text-base">
          <Check className="text-primary" size={18} />
          <span className="text-primary font-medium">
            {t.completedIn}{" "}
            {formatDuration(
              intervalToDuration({
                start: workspace.executeStart,
                end: workspace.executeEnd,
              }),
            )
              .replace(/minutes?/, "min")
              .replace(/seconds?/, "sec")}
          </span>
        </p>
      )}

      {!workspace.result &&
        workspace.steps.length > 0 &&
        workspace.status !== "executing" && (
          <div className="flex flex-row">
            <Plan
              workspace={workspace}
              user={user}
              className="w-full bg-transparent md:mx-2 md:w-1/3"
            />
          </div>
        )}

      {workspace.tldr && workspace.status === "completed" && (
        <div
          className={cn(
            "mt-2 flex w-max max-w-[90vw] flex-col overflow-x-auto md:max-w-[655px]",
          )}
        >
          <Markdown className="prose dark:prose-invert max-w-full">
            {workspace.tldr}
          </Markdown>
        </div>
      )}

      {workspace.content && (
        <div className="bg-muted/50 relative mt-2 flex w-max max-w-[90vw] flex-col overflow-x-auto rounded-3xl px-3 py-2 md:max-w-[655px]">
          <MessageBox
            className="prose dark:prose-invert h-32 max-w-full overflow-hidden"
            content={getContentWithoutFunctionCall(workspace.content)}
          />
          <div className="absolute left-0 top-0 h-full w-full bg-gradient-to-b from-[#f9f9f90f] to-[#f9f9f9] dark:from-[#04061200] dark:to-[#040612E6]" />
        </div>
      )}
    </li>
  );
};
