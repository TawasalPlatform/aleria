"use client";

import { Plan } from "@/app/(main)/workspaces/[id]/plan";
import {
  Chat as ChatType,
  ExtendedMessage,
  Step,
  StrippedDoc,
  User,
  Workspace as WorkspaceType,
} from "@aleria/db";

import { deleteWorkspace, makeStrategy } from "@/app/(main)/workspaces/actions";
import { Chat } from "@/components/chat";
import { Alert } from "@/components/chat/alert";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { SelectProvider } from "@/lib/chat/select";
import {
  GemIcon,
  LinkIcon,
  MoreVertical,
  Trash2,
  UserCog2,
  UserPlus2,
} from "lucide-react";

import { handleCopyClick } from "@/app/(main)/workspaces/copy-link";
import { HeaderTitle } from "@/components/header-title";

export function Workspace({
  workspace,
  sources,
  chat,
  messages,
  user,
  workspaces,
  chatList,
}: {
  workspace: WorkspaceType & { steps: Step[] };
  sources: StrippedDoc[];
  user?: User;
  chat: ChatType;
  messages: ExtendedMessage[];
  workspaces?: WorkspaceType[];
  chatList?: ChatType[];
}) {
  const basePath = [
    {
      href: "/workspaces",
      title: "workspaces",
      className: !workspace?.id ? "inline-block" : "",
    },
  ];
  const paths = workspace?.id
    ? [...basePath, { title: workspace.name! }]
    : basePath;

  return (
    <main className="flex flex-col">
      <header className="bg-background sticky top-10 z-10 flex w-full items-center justify-between px-4 align-middle md:container md:py-2">
        <HeaderTitle paths={paths} />

        {user && (
          <div className="flex gap-1.5">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="icon"
                  variant="ghost"
                  className="hover:bg-background hover:text-blue-500"
                >
                  <UserPlus2 size={18} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() => handleCopyClick("join", workspace.id)}
                >
                  <UserCog2 size={16} className="mr-2" />
                  invite collaborator
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleCopyClick("public", workspace.id)}
                >
                  <LinkIcon size={16} className="mr-2" /> copy public link
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="icon"
                  variant="ghost"
                  className="hover:bg-background hover:text-primary"
                >
                  <MoreVertical size={18} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                  <Alert
                    btn={
                      <button className="flex items-center">
                        <GemIcon size={16} className="mr-2" />
                        save as strategy
                      </button>
                    }
                    title="Do you want to save this plan as a Strategy?"
                    desc="By that you will be able to reuse Strategy in future Workspaces"
                    onAccept={async () => await makeStrategy(workspace.id)}
                  />
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                  <Alert
                    btn={
                      <button className="flex items-center">
                        <Trash2 size={16} className="mr-2" />
                        delete workspace
                      </button>
                    }
                    title="Do you really want to delete this workspace?"
                    onAccept={async () => await deleteWorkspace(workspace.id)}
                  />
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </header>

      <div className="flex flex-col gap-4 px-4 md:container md:flex-row">
        <section className="h-max w-full shrink-0 flex-col pt-12 md:sticky md:top-14 md:basis-1/3">
          <Plan workspace={workspace} sources={sources} />
        </section>

        {workspace.steps.length > 0 && (
          <SelectProvider workspaces={workspaces} chatList={chatList}>
            <Chat
              user={user}
              chat={chat}
              initialMessages={messages}
              noContainer
              defaultModel="llama"
            />
          </SelectProvider>
        )}
      </div>
    </main>
  );
}
