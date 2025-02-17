"use client";

import { MessageBox } from "@/app/(main)/workspaces/[id]/message-box";

import { Plan } from "@/app/(main)/workspaces/[id]/plan";
import {
  deleteWorkspace,
  makeStrategy,
  renameWorkspace,
  revertWorkspace,
} from "@/app/(main)/workspaces/actions";
import { handleCopyClick } from "@/app/(main)/workspaces/copy-link";
import { Alert } from "@/components/chat/alert";
import { Button } from "@/components/ui/button";
import { Check, Copy, GemIcon, Link, Pen, Trash2, Undo2 } from "lucide-react";

import { HeaderTitle } from "@/components/header-title";
import { useTranslations } from "@/i18n/provider";
import { copyToClipboard } from "@/lib/utils";
import { type Workspace } from "@/types/common";
import { Step, User } from "@aleria/db";
import { formatDuration, intervalToDuration } from "date-fns";
import { useState } from "react";

export default function WorkspaceResult({
  workspace,
  user,
}: {
  workspace: Workspace & { steps: Step[] };
  user: User;
}) {
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const t = useTranslations();

  function updateName(formData: FormData) {
    const name = formData.get("name") as string;

    if (name) {
      renameWorkspace(name, workspace.id);
    }
    setIsEditing(false);
  }

  const handleEdit = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsEditing(true);
  };

  const basePath = [
    {
      href: "/workspaces",
      title: "workspaces",
      className: !workspace?.id ? "inline-block" : "",
    },
  ];
  const paths = workspace?.id ? [{ title: workspace.name! }] : basePath;

  return (
    <main className="flex flex-col px-4 pb-12 md:container md:flex-row md:gap-10 md:px-4">
      <section className="mb-10 flex basis-2/3 flex-col items-center gap-2 overflow-x-auto">
        <MessageBox
          content={workspace.result || ""}
          className="prose dark:prose-invert max-w-full"
        />
      </section>

      <div className="sticky top-12 h-fit basis-1/3">
        <div className="flex w-full items-center gap-1.5">
          {isEditing ? (
            <form
              className="flex w-full items-center gap-2"
              action={updateName}
            >
              <input
                id="name"
                name="name"
                type="text"
                className="line-clamp-1 w-full rounded-md bg-transparent text-xl font-semibold focus:outline-0 md:text-2xl"
                defaultValue={workspace?.name}
                autoFocus
              />
              <div className="text-muted-foreground flex items-center align-middle">
                <Button
                  size="icon"
                  variant="ghost"
                  className="hover:text-primary text-muted-foreground h-6 w-7 rounded-full hover:bg-transparent"
                >
                  <Check size={20} />
                </Button>
              </div>
            </form>
          ) : (
            <div className="group flex w-full items-center gap-1.5">
              <HeaderTitle paths={paths} />
              <Button
                size="icon"
                variant="ghost"
                className="hover:text-primary text-muted-foreground h-6 w-7 rounded-full hover:bg-transparent group-hover:visible md:invisible"
                onClick={(e) => handleEdit(e)}
              >
                <Pen size={20} />
              </Button>
            </div>
          )}
        </div>

        <Plan workspace={workspace} user={user} />

        <p className="mb-8 pt-2 font-semibold">
          completed in:{" "}
          <span className="text-primary">
            {formatDuration(
              intervalToDuration({
                start: workspace.executeStart,
                end: workspace.executeEnd,
              }),
              { format: ["minutes", "seconds"] },
            )}
          </span>
        </p>

        <div className="flex flex-col sm:flex-row sm:gap-2">
          {workspace.status === "completed" && (
            <Button
              onClick={() => handleCopyClick("public", workspace.id)}
              className="mb-2 w-full gap-1"
            >
              <Link size={18} /> {t.copyPublicLink}
            </Button>
          )}
          <Button
            onClick={() => copyToClipboard(workspace.result!)}
            className="mb-2 w-full gap-1"
            variant="outline"
          >
            <Copy size={18} /> {t.copyResult}
          </Button>
        </div>
        <div className="flex flex-col sm:flex-row sm:gap-2">
          <Alert
            btn={
              <Button className="mb-2 w-full gap-1" variant="outline">
                <Undo2 size={16} />
                revert
              </Button>
            }
            title="delete result of workspace and return to plan & execution?"
            onAccept={async () => await revertWorkspace(workspace.id)}
            acceptClassName="bg-destructive text-destructive-foreground hover:bg-background hover:text-destructive"
            acceptTitle="revert"
          />
          <Alert
            btn={
              <Button className="mb-2 w-full gap-1" variant="outline">
                <GemIcon size={16} />
                {t.saveAsStrategy}
              </Button>
            }
            title="save this plan as a Strategy?"
            desc="Strategies can help you start new workspaces"
            onAccept={async () => await makeStrategy(workspace.id)}
            acceptTitle="save"
          />
          <Alert
            btn={
              <Button className="mb-2 w-full gap-1" variant="outline">
                <Trash2 size={16} />
                delete workspace
              </Button>
            }
            title="delete workspace?"
            onAccept={async () => await deleteWorkspace(workspace.id)}
            acceptClassName="bg-destructive text-destructive-foreground hover:bg-background hover:text-destructive"
            acceptTitle="delete"
          />
        </div>
      </div>
    </main>
  );
}
