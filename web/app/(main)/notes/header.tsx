"use client";

import { HeaderTitle } from "@/components/header-title";
import { useTranslations } from "@/i18n/provider";
import { Chat } from "@aleria/db";

import { Plus } from "lucide-react";

import { createNewChat } from "@/app/actions";
import { Button } from "@/components/ui/button";

export function Header({ chat }: { chat?: Chat }) {
  const t = useTranslations();

  const basePath = [
    {
      href: "/notes",
      title: t.notes.title,
      className: !chat?.id ? "inline-block" : "",
    },
  ];
  const paths = chat?.id ? [{ title: chat.name! }] : basePath;
  return (
    <div className="bg-background sticky top-10 z-20 flex w-full items-center justify-between pl-4 pr-2 md:hidden">
      <HeaderTitle paths={paths} />
      <Button
        variant="ghost"
        size="icon"
        onClick={() => createNewChat(t.notes.newNote)}
      >
        <Plus size={18} className="sensitive-icon" />
      </Button>
    </div>
  );
}
