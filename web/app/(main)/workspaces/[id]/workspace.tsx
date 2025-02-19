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
  UserWithRoles,
} from "@aleria/db";

import {
  deleteWorkspace,
  makeStrategy,
  renameWorkspace,
} from "@/app/(main)/workspaces/actions";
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
  Check,
  GemIcon,
  LinkIcon,
  MoreVertical,
  Pen,
  Trash2,
  UserPlus2,
} from "lucide-react";
import { useState } from "react";

export function Workspace({
  workspace,
  sources,
  chat,
  messages,
  user,
  chatList,
  workspaces,
  members,
}: {
  workspace: WorkspaceType & { steps: Step[] };
  sources: StrippedDoc[];
  user: UserWithRoles;
  chat: ChatType & { rights: ChatRoles };
  messages: ExtendedMessage[];
  workspaces?: WorkspaceType[];
  chatList?: ChatType[];
  members?: User[];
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
    <main className="flex grow flex-col pt-12">
      <header className="bg-background fixed left-0 right-0 top-10 z-10 pb-2 align-middle">
        <div className="flex w-full items-center justify-between px-4 md:container md:px-4">
          <div className="flex w-full items-center gap-1.5">
            {isEditing ? (
              <form
                className="flex w-full items-center justify-between gap-2"
                action={updateName}
              >
                <input
                  id="name"
                  name="name"
                  type="text"
                  className="line-clamp-1 w-full rounded-md bg-transparent py-1 text-xl font-semibold focus:outline-0 md:text-2xl"
                  defaultValue={workspace?.name}
                  autoFocus
                />
                <div className="text-muted-foreground flex items-center align-middle">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="hover:text-primary h-6 w-7 rounded-full hover:bg-transparent"
                  >
                    <Check size={14} />
                  </Button>
                </div>
              </form>
            ) : (
              <div className="group flex w-full items-center justify-between gap-1.5">
                <HeaderTitle paths={paths} />
                <Button
                  size="icon"
                  variant="ghost"
                  className="hover:text-primary h-6 w-7 rounded-full hover:bg-transparent group-hover:visible md:invisible"
                  onClick={(e) => handleEdit(e)}
                >
                  <Pen size={14} />
                </Button>
              </div>
            )}
          </div>
          {user && chat.userId === user.id && (
            <div className="-mr-2 flex gap-px">
              {chat.usersToChats && (
                <Collab
                  owner={user}
                  users={chat.usersToChats}
                  chat={chat}
                  members={members}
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
                  {workspace.status === "completed" && (
                    <DropdownMenuItem
                      onClick={() => handleCopyClick("public", workspace.id)}
                    >
                      <LinkIcon size={16} className="mr-2" /> {t.copyPublicLink}
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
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
                  <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                    <Alert
                      btn={
                        <button className="flex items-center">
                          <Trash2 size={16} className="mr-2" />
                          {t.deleteWorkspace}
                        </button>
                      }
                      title={t.deleteWorkspaceTitle}
                      onAccept={async () => await deleteWorkspace(workspace.id)}
                    />
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
        </div>
      </header>

      <div className="flex grow flex-col md:container md:flex-row md:gap-4 md:px-4">
        <section className="sticky top-14 h-max w-full shrink-0 basis-1/3 flex-col px-4 md:sticky md:top-24 md:basis-1/3 md:px-0">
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
