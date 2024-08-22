"use client";

import { Chat } from "@/components/chat";
import { HeaderTitle } from "@/components/header-title";
import { SelectProvider } from "@/lib/chat/select";
import { Book as BookType, Message, User } from "@aleria/db";
import { createYooptaEditor } from "@yoopta/editor";
import { useMemo } from "react";
import { Editor } from "../editor";
import Sidebar from "./sidebar";

import { deleteBook } from "@/app/(main)/books/actions";
import { Alert } from "@/components/chat/alert";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical, Trash2 } from "lucide-react";

type Props = {
  book: BookType;
  chat: any;
  user: User;
  messages: Message[];
};

export const Book = ({ book, chat, user, messages }: Props) => {
  const editor = useMemo(() => createYooptaEditor(), []);

  const basePath = [
    {
      href: "/feed",
      title: "books",
      className: !book?.id ? "inline-block" : "",
    },
  ];
  const paths = book?.id ? [...basePath, { title: book.title! }] : basePath;

  return (
    <main className="flex h-screen flex-col">
      <header className="bg-background sticky top-10 z-10 flex w-full items-center justify-between px-4 align-middle md:container md:py-2">
        <HeaderTitle paths={paths} />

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
                        delete book
                      </button>
                    }
                    title="Do you really want to delete this book?"
                    onAccept={async () => await deleteBook(book.id)}
                  />
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </header>
      <div className="flex h-full flex-col px-4 md:container md:flex-row md:gap-4">
        <div className="bg-background sticky top-0 overflow-y-auto pt-20 md:h-full md:basis-8/12">
          {book && <Editor book={book} editor={editor} />}
        </div>
        <section className="flex h-screen flex-col md:basis-4/12">
          <Sidebar editor={editor} />
          <div className="mb-6 flex flex-grow flex-col">
            <h1 className="line-clamp-1 grow text-xl font-semibold md:text-2xl">
              Chat
            </h1>
            <SelectProvider>
              <Chat
                id={chat.id}
                chat={chat}
                user={user}
                initialMessages={messages}
                noContainer
                noHints
              />
            </SelectProvider>
          </div>
        </section>
      </div>
    </main>
  );
};
