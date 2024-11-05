"use client";

import { kindToRoute } from "@/app/(main)/chats/[id]/page";
import { generateInviteToken, setChatUserRole } from "@/app/actions";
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
import { copyToClipboard } from "@/lib/utils";
import { Chat, ChatKind, ChatRoles, ChatUser } from "@aleria/db";
import { Copy, RefreshCw } from "lucide-react";
import { User } from "next-auth";
import { PropsWithChildren, useEffect } from "react";
import { toast } from "sonner";

type Props = {
  chat: Chat;
  asChild?: boolean;
  align?: "start" | "end" | "center";
  users: ChatUser[];
  owner: User;
};

function getEmailAbbreviation(email: string): string {
  const localPart = email.split("@")[0];
  const cleanedPart = localPart.replace(/[^a-zA-Z0-9]/g, "");
  return cleanedPart.substring(0, 2);
}

function getLinks(inviteToken: string): {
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

export function Collab({
  chat,
  children,
  asChild,
  align = "start",
  users,
  owner,
}: PropsWithChildren<Props>) {
  const t = useTranslations();

  const handleCopyClick = () => {
    copyToClipboard(joinLink);
    toast.success(t.notes.share.linkCopied);
  };

  useEffect(() => {
    if (!chat.inviteToken) {
      async function generate() {
        await generateInviteToken({ chatId: chat.id, role: "chat" });
      }

      generate();
    }
  }, []);

  useSocketOn("user_joined", (payload) => {
    revalidate(`/${kindToRoute[chat.kind as ChatKind]}/${payload.chatId}`);
  });

  const { joinLink, displayLink } = getLinks(chat.inviteToken!);

  return (
    <Popover>
      <PopoverTrigger asChild={asChild}>{children}</PopoverTrigger>
      <PopoverContent
        align={align}
        className="bg-background ring-1 ring-blue-500 md:w-[32rem]"
      >
        <h2 className="text-lg font-semibold">{t.notes.share.title}</h2>

        <div className="flex items-center">
          <p className="truncate font-mono text-blue-500">
            {displayLink.substring(0, 80)}
          </p>
          <Select
            onValueChange={async (value) =>
              await generateInviteToken({
                chatId: chat.id,
                role: value as ChatRoles,
              })
            }
            defaultValue="chat"
          >
            <SelectTrigger className="border-none p-0.5 text-right focus:ring-transparent focus-visible:ring-0 focus-visible:ring-offset-0">
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="chat">{t.notes.share.canChat}</SelectItem>
              <SelectItem value="read">{t.notes.share.readOnly}</SelectItem>
            </SelectContent>
          </Select>
          <Button
            size="icon"
            variant="ghost"
            className="shrink-0 hover:bg-transparent hover:text-blue-500"
            onClick={handleCopyClick}
          >
            <Copy size={16} />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="text-muted-foreground shrink-0 hover:bg-transparent"
          >
            <RefreshCw size={16} />
          </Button>
        </div>
        <Separator className="my-3" />
        <div className="space-y-2">
          <div className="grid gap-4">
            <div className="flex items-center justify-between space-x-1 rtl:space-x-reverse">
              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <Avatar className="h-9 w-9">
                  <AvatarFallback>
                    {getEmailAbbreviation(owner.email || "")}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-muted-foreground text-sm">{owner.email}</p>
                </div>
              </div>
              <p className="text-sm font-semibold">{t.notes.share.owner}</p>
            </div>
            {users.map(({ user, userId, role }) => (
              <div
                key={userId}
                className="flex items-center justify-between space-x-1 rtl:space-x-reverse"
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
                  <SelectTrigger className="flex w-auto gap-2 border-none p-0.5 focus:ring-transparent focus-visible:ring-0 focus-visible:ring-offset-0">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="chat">
                      {t.notes.share.canChat}
                    </SelectItem>
                    <SelectItem value="read">
                      {t.notes.share.readOnly}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
