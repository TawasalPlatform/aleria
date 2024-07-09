"use client";

import { Plan } from "@/app/(main)/workspaces/[id]/plan";
import { type Workspace } from "@/types/common";
import { StrippedDoc } from "@aleria/db";

import { deleteWorkspace } from "@/app/(main)/workspaces/actions";
import { Alert } from "@/components/chat/alert";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { copyToClipboard } from "@/lib/utils";
import { MoreVertical, Trash2, UserPlus2 } from "lucide-react";
import { PropsWithChildren } from "react";
import { toast } from "sonner";

export function SectionHeader({
  title,
  desc,
}: {
  title: string;
  desc?: string;
}) {
  return (
    <div className="bg-background sticky top-0 z-50">
      <header className="pb-2">
        <h2 className="mb-1 text-xl font-medium">{title}</h2>
        <p className="text-muted-foreground/50 text-sm">{desc}</p>
      </header>
    </div>
  );
}

export function Workspace({
  workspace,
  sources,
  children,
}: PropsWithChildren<{
  workspace: Workspace;
  sources: StrippedDoc[];
}>) {
  const handleCopyClick = () => {
    const port = window.location.port ? `:${window.location.port}` : "";
    const joinLink = `${window.location.protocol}//${window.location.hostname}${port}/workspaces/${workspace?.id}/join`;
    copyToClipboard(joinLink);
    toast.success("Invite link copied!");
  };

  return (
    <main className="flex h-screen flex-col pt-10">
      <header className="border-border/50 mb-2 w-full border-b py-3">
        <div className="flex items-center justify-between px-4 md:container">
          <h1 className="text-2xl font-semibold">{workspace?.name}</h1>
          <div className="flex">
            <Button variant="ghost" size="icon" onClick={handleCopyClick}>
              <UserPlus2 size={16} />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="icon" variant="ghost">
                  <MoreVertical size={20} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                  <Alert
                    btn={
                      <button className="flex items-center">
                        <Trash2 size={16} className="mr-2" />
                        Delete workspace
                      </button>
                    }
                    title="Do you really want to delete this workspace?"
                    onAccept={async () => await deleteWorkspace(workspace.id)}
                  />
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>
      <div className="flex overflow-y-auto px-4 md:container md:h-full">
        <section className="flex w-full flex-col overflow-y-auto md:h-full md:basis-2/5">
          <SectionHeader title="Plan" desc="How to deal with job" />
          <Plan workspace={workspace} sources={sources} />
        </section>

        <section className="flex flex-col overflow-y-auto md:h-full md:basis-3/5">
          {children}
        </section>
      </div>
    </main>
  );
}
