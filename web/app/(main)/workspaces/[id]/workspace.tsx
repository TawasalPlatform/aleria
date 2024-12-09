"use client";

import { Plan } from "@/app/(main)/workspaces/[id]/plan";
import { type Workspace as WorkspaceType } from "@/types/common";
import {
  ChatRoles,
  Chat as ChatType,
  ExtendedMessage,
  Step,
  StrippedDoc,
  User,
} from "@aleria/db";

import { deleteWorkspace, makeStrategy } from "@/app/(main)/workspaces/actions";
import { handleCopyClick } from "@/app/(main)/workspaces/copy-link";
import { Chat } from "@/components/chat";
import { Alert } from "@/components/chat/alert";
import { Collab } from "@/components/collab";
import { HeaderTitle } from "@/components/header-title";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTranslations } from "@/i18n/provider";
import { SelectProvider } from "@/lib/chat/select";
import {
  GemIcon,
  LinkIcon,
  MoreVertical,
  Trash2,
  UserPlus2,
} from "lucide-react";

export function Workspace({
  workspace,
  sources,
  chat,
  messages,
  user,
  chatList,
  workspaces,
}: {
  workspace: WorkspaceType & { steps: Step[] };
  sources: StrippedDoc[];
  user: User;
  chat: ChatType & { rights: ChatRoles };
  messages: ExtendedMessage[];
  workspaces?: WorkspaceType[];
  chatList?: ChatType[];
}) {
  const t = useTranslations();
  const basePath = [
    {
      href: "/workspaces",
      title: "workspaces",
      className: !workspace?.id ? "inline-block" : "",
    },
  ];
  const paths = workspace?.id ? [{ title: workspace.name! }] : basePath;

  return (
    <main className="flex flex-col">
      <header className="bg-background fixed left-0 right-0 top-10 z-10 flex w-full items-center justify-between px-4 align-middle md:container">
        <HeaderTitle paths={paths} />
        {user && chat.userId === user.id && (
          <div className="-mr-2 flex gap-px">
            {chat.usersToChats && (
              <Collab
                owner={user}
                users={chat.usersToChats}
                chat={chat}
                asChild
              >
                <Button
                  size="icon"
                  variant="ghost"
                  className="rounded-full hover:bg-transparent hover:text-blue-500"
                >
                  <UserPlus2 size={18} />
                </Button>
              </Collab>
            )}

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
                <DropdownMenuItem
                  onClick={() => handleCopyClick("public", workspace.id)}
                >
                  <LinkIcon size={16} className="mr-2" /> copy public link
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                  <Alert
                    btn={
                      <button className="flex items-center">
                        <GemIcon size={16} className="mr-2" />
                        {t.saveAsStrategy}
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

      <div className="flex min-h-screen flex-col md:container md:h-full md:flex-row md:gap-4">
        <section className="sticky top-14 h-max w-full shrink-0 basis-1/3 flex-col px-4 py-10 md:sticky md:top-14 md:basis-1/3 md:px-0">
          <Plan workspace={workspace} sources={sources} user={user} />
        </section>
        <section className="bg-background z-0 flex grow flex-col md:basis-2/3">
          {workspace.steps.length > 0 &&
            ["executing", "completed"].includes(workspace.status || "") && (
              <SelectProvider chatList={chatList} workspaces={workspaces}>
                <Chat
                  rights={chat.rights}
                  chat={chat}
                  user={user}
                  initialMessages={messages}
                />
              </SelectProvider>
            )}
        </section>
      </div>
    </main>
  );
}
