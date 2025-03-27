"use client";

import { kindToRoute } from "@/app/(main)/chats/[id]/kindToRoute";

import {
  addUserToChat,
  changeTokenRole,
  generateInviteToken,
  removeChatUser,
  setChatUserRole,
} from "@/components/collab/actions";

import { SubmitButton } from "@/components/submit-button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Separator } from "@/components/ui/separator";
import { useTranslations } from "@/i18n/provider";
import { revalidate } from "@/lib/chat/revalidate";
import { useSocketOn } from "@/lib/socket/client";
import { copyToClipboard, getEmailAbbreviation } from "@/lib/utils";

import { Chat, ChatKind, ChatRoles, ChatUser, User } from "@aleria/db";

import { Copy, PlusIcon, RefreshCw, X } from "lucide-react";
import { PropsWithChildren, useMemo } from "react";
import { toast } from "sonner";

import { Team, usersToTeams } from "@aleria/db";
import { useState } from "react";

type Props = {
  chat: Chat;
  asChild?: boolean;
  users: ChatUser[];
  owner: User;
};

export function getLinks(inviteToken: string): {
  joinLink: string;
  displayLink: string;
} {
  if (global.window) {
    const port = window.location.port ? `:${window.location.port}` : "";
    const joinLink = `${window.location.protocol}//${window.location.hostname}${port}/i/${inviteToken}`;
    const displayLink = `${window.location.hostname}${port}/i/${inviteToken}`;

    return { joinLink, displayLink };
  }

  return { joinLink: "", displayLink: "" };
}

function useTeam(id?: string) {
  const [team, setTeam] = useState<
    | (Team & {
        users: (typeof usersToTeams.$inferSelect & User)[];
      })
    | null
  >(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchTeams = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`${process.env.NEXT_PUBLIC_WS_URL!}/teams`, {
        credentials: "include",
      });

      if (response.ok) {
        const teamData = await response.json();
        setTeam(
          teamData as Team & {
            users: (typeof usersToTeams.$inferSelect & User)[];
          },
        );
      }
    } catch (err) {
      console.error("Failed to fetch team:", err);
      setError(err as Error);
      setTeam(null);
    } finally {
      setLoading(false);
    }
  };

  return { team, loading, error, fetch: fetchTeams };
}

export function Collab({
  children,
  asChild,
  chat,
  owner,
  users,
}: PropsWithChildren<Props>) {
  const t = useTranslations();

  const handleCopyClick = () => {
    copyToClipboard(joinLink);
    toast.success(t.linkCopied);
  };

  useSocketOn("user_joined", (payload) => {
    revalidate(`/${kindToRoute[chat.kind as ChatKind]}/${payload.chatId}`);
  });

  const { joinLink, displayLink } = getLinks(chat.inviteToken!);

  const { error, loading, team, fetch } = useTeam();

  const filteredMembers = useMemo(() => {
    return team?.users?.filter(
      ({ id }) => owner.id !== id && !users?.some((user) => user.userId === id),
    );
  }, [team, owner, users]);

  return (
    <Popover onOpenChange={fetch}>
      <PopoverTrigger asChild={asChild}>{children}</PopoverTrigger>
      <PopoverContent
        side="left"
        align="start"
        className="bg-background ring-1 ring-blue-500 md:w-[32rem]"
      >
        <h2 className="text-lg font-semibold">{t.collabTitle}</h2>

        <form className="flex items-center justify-between">
          <input type="hidden" name="chatId" value={chat.id} />

          <p className="line-clamp-1 font-mono text-blue-500">
            {displayLink.substring(0, 80)}
          </p>
          <Select
            name="inviteRole"
            onValueChange={async (value) =>
              await changeTokenRole({
                chatId: chat.id,
                role: value as ChatRoles,
              })
            }
            defaultValue="chat"
          >
            <SelectTrigger className="w-max flex-row-reverse gap-2 border-none p-0.5 text-right focus:ring-transparent focus-visible:ring-0 focus-visible:ring-offset-0">
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="chat">{t.canChat}</SelectItem>
              <SelectItem value="read">{t.readOnly}</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="shrink-0 hover:bg-transparent hover:text-blue-500"
              onClick={handleCopyClick}
            >
              <Copy size={16} />
            </Button>
            <SubmitButton
              size="icon"
              variant="ghost"
              className="text-muted-foreground shrink-0 hover:bg-transparent"
              formAction={generateInviteToken}
            >
              <RefreshCw size={16} />
            </SubmitButton>
          </div>
        </form>

        <Separator className="my-3" />

        <div className="max-h-96 space-y-2 overflow-y-scroll">
          <div className="grid gap-4">
            <div className="flex items-center justify-between space-x-1 rtl:space-x-reverse">
              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <Avatar className="h-9 w-9">
                  <AvatarFallback>
                    {getEmailAbbreviation(owner.email || "")}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm">{owner.email}</p>
                </div>
              </div>
              <p className="text-sm font-semibold">{t.owner}</p>
            </div>
            {users
              ?.filter(({ userId }) => owner.id !== userId)
              .map(({ user, userId, role }) => (
                <div
                  key={userId}
                  className="group flex items-center justify-between space-x-1 rtl:space-x-reverse"
                >
                  <div className="flex items-center space-x-2 rtl:space-x-reverse">
                    <Avatar className="h-9 w-9">
                      <AvatarFallback>
                        {getEmailAbbreviation(user.email)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-muted-foreground text-sm">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      className="invisible flex h-6 items-center gap-1.5 rounded-full hover:bg-transparent hover:text-red-500 group-hover:visible"
                      onClick={async () =>
                        await removeChatUser({ chatId: chat.id, userId })
                      }
                    >
                      <X className="mt-0.5" size={18} /> remove
                    </Button>

                    <Select
                      onValueChange={async (value: ChatRoles) =>
                        await setChatUserRole({
                          chatId: chat.id,
                          role: value,
                          userId,
                        })
                      }
                      value={role}
                    >
                      <SelectTrigger className="flex w-auto flex-row-reverse gap-2 border-none p-0.5 focus:ring-transparent focus-visible:ring-0 focus-visible:ring-offset-0">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="chat">{t.canChat}</SelectItem>
                        <SelectItem value="read">{t.readOnly}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              ))}
            {filteredMembers && filteredMembers.length > 0 && (
              <>
                <Separator />
                {filteredMembers.map(({ id, email }) => (
                  <div
                    key={id}
                    className="flex items-center justify-between space-x-1 rtl:space-x-reverse"
                  >
                    <div className="flex items-center space-x-2 rtl:space-x-reverse">
                      <Avatar className="h-9 w-9">
                        <AvatarFallback>
                          {getEmailAbbreviation(email)}
                        </AvatarFallback>
                      </Avatar>

                      <div>
                        <p className="text-muted-foreground text-sm">{email}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        className="flex h-6 items-center gap-1.5 rounded-full pr-0 text-blue-500 hover:bg-transparent hover:text-blue-700"
                        onClick={async () =>
                          await addUserToChat({ chatId: chat.id, userId: id })
                        }
                      >
                        <PlusIcon className="mt-0.5" size={18} /> add
                      </Button>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
