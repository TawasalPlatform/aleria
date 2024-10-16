"use client";

import { HeaderTitle } from "@/components/header-title";
import {
  Book as BookType,
  ChatRoleKind,
  Chat as ChatType,
  ChatUser,
  Message,
  User,
  Workspace,
} from "@aleria/db";
import { createYooptaEditor } from "@yoopta/editor";
import { useEffect, useMemo, useState } from "react";
import { Editor } from "../editor";

import Sidebar from "@/app/(main)/books/[id]/sidebar";
import { deleteBook } from "@/app/(main)/books/actions";
import { Chat } from "@/components/chat";
import { Alert } from "@/components/chat/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { useTranslations } from "@/i18n/provider";
import { SelectProvider } from "@/lib/chat/select";
import { throttle } from "lodash";
import { MoreVertical, Trash2 } from "lucide-react";

type Props = {
  book: BookType;
  chat: ChatType & { rights: ChatRoleKind; usersToChats: ChatUser[] };
  user: User;
  messages: Message[];
  chatList?: ChatType[];
  workspaces?: Workspace[];
};

export const Book = ({
  book,
  chat,
  user,
  messages,
  chatList,
  workspaces,
}: Props) => {
  const t = useTranslations();
  const editor = useMemo(() => createYooptaEditor(), []);

  const basePath = [
    {
      href: "/feed",
      title: "books",
      className: !book?.id ? "inline-block" : "",
    },
  ];
  const paths = book?.id ? [{ title: book.title! }] : basePath;

  const [wordCount, setWordCount] = useState(0);

  function countWords() {
    const content = editor.getEditorValue();
    const plainText = editor.getPlainText(content);
    const words = plainText.trim().split(/\s+/).filter(Boolean);
    setWordCount(words.length);
  }

  const countWordsThrottled = throttle(countWords, 1000);

  useEffect(() => {
    countWords();
  }, []);

  return (
    <main className="flex min-h-screen flex-col">
      <header className="bg-background self fixed left-0 right-0 top-10 z-10 flex w-full items-center justify-between px-4 align-middle md:container">
        <HeaderTitle paths={paths} />

        <Badge variant="outline" className="min-w-max">
          {t.format(t.books.words, { count: wordCount })}
        </Badge>

        {user && (
          <div className="flex gap-1.5">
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
                        <Trash2 size={16} className="mr-2" />
                        {t.books.deleteBook}
                      </button>
                    }
                    title={t.books.deleteBookConfirm}
                    onAccept={async () => await deleteBook(book.id)}
                  />
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </header>
      <div className="flex flex-col justify-between md:container md:flex-row md:gap-20">
        <div className="bg-background h-full min-h-screen max-w-prose basis-6/12 px-3 pt-24">
          {book && (
            <Editor
              book={book}
              editor={editor}
              countWords={countWordsThrottled}
            />
          )}
        </div>
        <section className="bg-background flex flex-col pt-24 md:sticky md:top-0 md:h-screen md:grow md:basis-4/12 md:overflow-y-auto">
          <div className="px-4">
            <Sidebar editor={editor} />
            <Separator className="my-2" />
            <h1 className="text-xl font-semibold md:text-2xl">Chat</h1>
          </div>
          <SelectProvider workspaces={workspaces} chatList={chatList}>
            <Chat
              rights={chat.rights}
              id={chat.id}
              chat={chat}
              user={user}
              noScrollDownOnMount
              initialMessages={messages}
              noAutoFocus
              noContainer
            />
          </SelectProvider>
        </section>
      </div>
    </main>
  );
};
