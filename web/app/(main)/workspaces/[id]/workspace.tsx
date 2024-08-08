"use client";

import { Plan } from "@/app/(main)/workspaces/[id]/plan";
import { type Workspace } from "@/types/common";
import {
  Chat as ChatType,
  ExtendedMessage,
  Step,
  StrippedDoc,
  User,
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
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import Link from "next/link";

export function Workspace({
  workspace,
  sources,
  chat,
  messages,
  user,
}: {
  workspace: Workspace & { steps: Step[] };
  sources: StrippedDoc[];
  user?: User;
  chat: ChatType;
  messages: ExtendedMessage[];
}) {
  return (
    <main className="flex h-screen flex-col pt-10">
      <header className="border-border/50 mb-2 flex w-full items-center justify-between border-b py-3 align-middle">
        <div className="flex items-center justify-between px-4 md:container">
          <h1 className="line-clamp-1 text-2xl font-semibold">
            <Link href="/workspaces" className="text-primary">
              workspaces
            </Link>{" "}
            / {workspace?.name}
          </h1>
          {user && (
            <div className="flex gap-1.5">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="hover:bg-background hover:text-blue-500"
                  >
                    <UserPlus2 size={16} />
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
                  <Button size="icon" variant="ghost">
                    <MoreVertical size={20} />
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
        </div>
      </header>

      <div className="flex flex-col gap-4 overflow-y-auto px-4 md:container md:h-full md:flex-row">
        <section className="hidden w-full flex-col overflow-y-auto pt-2 md:flex md:basis-2/5">
          <Plan workspace={workspace} sources={sources} />
        </section>

        <Accordion
          type="single"
          className="bg-background sticky top-0 z-10 md:hidden"
          collapsible
        >
          <AccordionItem value="item-1">
            <AccordionTrigger>Plan</AccordionTrigger>
            <AccordionContent>
              <Plan workspace={workspace} sources={sources} />
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        {workspace.steps.length > 0 && (
          <section className="flex flex-col overflow-y-auto md:h-full md:basis-3/5">
            <SelectProvider>
              <Chat
                user={user}
                chat={chat}
                initialMessages={messages}
                noHints
                noContainer
                defaultModel="llama"
              />
            </SelectProvider>
          </section>
        )}
      </div>
    </main>
  );
}
