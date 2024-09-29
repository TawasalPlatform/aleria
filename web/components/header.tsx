"use client";

import { signOut } from "@/app/auth/actions";
import { whitelist } from "@/app/auth/whitelist";
import { Connecting } from "@/components/connecting";
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarSeparator,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "@/components/ui/menubar";
import { useModel } from "@/lib/model-context";
import useServerAction from "@/lib/useServerAction";
import { cn } from "@/lib/utils";
import aleria from "@/public/aleria.svg";
import { Book, Menu, Model, User, Workspace } from "@aleria/db";
import {
  BadgeAlert,
  BadgeCheck,
  Ban,
  ChevronRight,
  GanttChart,
  Loader2,
  LogOut,
  Moon,
  MoreHorizontal,
  Plus,
  Settings,
  SettingsIcon,
  Sun,
  TabletSmartphone,
  User2,
} from "lucide-react";
import { useTheme } from "next-themes";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
// import { Warning } from "../components/chat/warning";

export const pendingBadge = (
  <span className="relative ml-1 flex h-1.5 w-1.5 items-center justify-center">
    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75"></span>
    <span className="relative inline-flex h-1 w-1 rounded-full bg-blue-500"></span>
  </span>
);

const IconByStatus = {
  pending: pendingBadge,
  planning: <GanttChart size={14} className="animate-pulse" />,
  completed: <ChevronRight size={14} />,
  failed: <Ban size={14} className="text-red-500" />,
  executing: <Loader2 size={14} className="text-primary animate-spin" />,
};

const models: Record<Partial<Model>, string> = {
  aleria: "aleria (best & stable)",
  aleria2_5: "aleria d (beta testing)",
  llama: "aleria w (big & experimental)",
  aleria_t_2_5: "aleria t0.0.1-alpha-not-production-ready-base",
  aleria_t_l: "aleria t0.0.1-alpha-not-production-ready-medium",
  aleria_t_mega_2_5: "aleria t0.0.1-alpha-not-production-ready-1-base",
  aleria_t_mega_l: "aleria t0.0.1-alpha-not-production-ready-1-medium",
  aleria_t_comp_2_5: "aleria t0.0.1-alpha-not-production-ready-2-base",
  aleria_t_comp_l: "aleria t0.0.1-alpha-not-production-ready-2-medium",
  aleria_t_comp2_2_5: "aleria t0.0.1-alpha-not-production-ready-3-base",
  aleria_t_comp2_l: "aleria t0.0.1-alpha-not-production-ready-3-medium",
};

const UserMenu = ({ user }: { user: User }) => {
  const { setTheme } = useTheme();
  const { model, setModel } = useModel();
  const [logout, isLoading] = useServerAction<void, void>(signOut);

  return (
    <MenubarMenu>
      <MenubarTrigger disabled={isLoading}>
        <div className="flex items-center gap-1 rounded-full">
          {/* {model === "deepseek" && (
            <BadgeAlert size={16} className="mr-1 text-orange-400" />
          )} */}
          {model === "llama" && (
            <BadgeAlert size={16} className="mr-1 text-blue-500" />
          )}
          {model === "aleria2_5" && (
            <BadgeAlert size={16} className="mr-1 text-green-700" />
          )}
          {model.startsWith("aleria_t") && (
            <BadgeAlert size={16} className="mr-1 text-pink-400" />
          )}
          <User2 className="md:hidden" size={18} />
          <span className="hidden md:inline-block">
            {isLoading ? (
              <span className={cn(isLoading && "animate-pulse")}>
                Logging out...
              </span>
            ) : (
              user.email
            )}
          </span>
        </div>
      </MenubarTrigger>
      <MenubarContent className="bg-background" align="end">
        <MenubarItem
          content="email=no"
          className="justify-center py-1 md:hidden"
        >
          {user.email}
        </MenubarItem>
        <MenubarSeparator className="md:hidden" />
        <MenubarSub>
          <MenubarSubTrigger>
            <Sun size={16} className="mr-1 block dark:hidden" />
            <Moon size={16} className="mr-1 hidden dark:block" />
            Toggle theme
          </MenubarSubTrigger>
          <MenubarSubContent className="bg-background">
            <MenubarItem onClick={() => setTheme("light")}>
              <Sun size={16} className="mr-1" /> light
            </MenubarItem>
            <MenubarItem onClick={() => setTheme("dark")}>
              <Moon size={16} className="mr-1" /> dark
            </MenubarItem>
            <MenubarItem onClick={() => setTheme("system")}>
              <Settings size={16} className="mr-1" /> system
            </MenubarItem>
          </MenubarSubContent>
        </MenubarSub>
        <MenubarSeparator />
        {whitelist.includes(user.email) && (
          <>
            <MenubarSub>
              <MenubarSubTrigger>
                {model === "aleria" && (
                  <BadgeCheck size={16} className="text-primary mr-1" />
                )}
                {model === "aleria2_5" && (
                  <BadgeAlert size={16} className="mr-1 text-green-700" />
                )}
                {model === "llama" && (
                  <BadgeAlert size={16} className="mr-1 text-blue-500" />
                )}
                {model.startsWith("aleria_t") && (
                  <BadgeAlert size={16} className="mr-1 text-pink-400" />
                )}
                {models[model]}
              </MenubarSubTrigger>
              <MenubarSubContent className="bg-background">
                <MenubarItem
                  onClick={() => setModel("aleria")}
                  className={cn(model === "aleria" && "text-primary")}
                >
                  <BadgeCheck size={16} className="text-primary mr-1" />
                  {models.aleria}
                </MenubarItem>
                <MenubarItem
                  onClick={() => setModel("aleria2_5")}
                  className={cn(model === "aleria2_5" && "text-green-700")}
                >
                  <BadgeAlert size={16} className="mr-1 text-green-700" />
                  {models.aleria2_5}
                </MenubarItem>
                <MenubarItem
                  onClick={() => setModel("llama")}
                  className={cn(model === "llama" && "text-blue-500")}
                >
                  <BadgeAlert size={16} className="mr-1 text-blue-500" />
                  {models.llama}
                </MenubarItem>

                <MenubarSeparator />

                <MenubarItem
                  onClick={() => setModel("aleria_t_2_5")}
                  className={cn(model === "aleria_t_2_5" && "text-pink-400")}
                >
                  <BadgeAlert size={16} className="mr-1 text-pink-400" />
                  {models.aleria_t_2_5}
                </MenubarItem>
                <MenubarItem
                  onClick={() => setModel("aleria_t_l")}
                  className={cn(model === "aleria_t_l" && "text-pink-400")}
                >
                  <BadgeAlert size={16} className="mr-1 text-pink-400" />
                  {models.aleria_t_l}
                </MenubarItem>

                <MenubarSeparator />

                <MenubarItem
                  onClick={() => setModel("aleria_t_mega_2_5")}
                  className={cn(
                    model === "aleria_t_mega_2_5" && "text-pink-400",
                  )}
                >
                  <BadgeAlert size={16} className="mr-1 text-pink-400" />
                  {models.aleria_t_mega_2_5}
                </MenubarItem>
                <MenubarItem
                  onClick={() => setModel("aleria_t_mega_l")}
                  className={cn(model === "aleria_t_mega_l" && "text-pink-400")}
                >
                  <BadgeAlert size={16} className="mr-1 text-pink-400" />
                  {models.aleria_t_mega_l}
                </MenubarItem>

                <MenubarSeparator />

                <MenubarItem
                  onClick={() => setModel("aleria_t_comp_2_5")}
                  className={cn(
                    model === "aleria_t_comp_2_5" && "text-pink-400",
                  )}
                >
                  <BadgeAlert size={16} className="mr-1 text-pink-400" />
                  {models.aleria_t_comp_2_5}
                </MenubarItem>
                <MenubarItem
                  onClick={() => setModel("aleria_t_comp_l")}
                  className={cn(model === "aleria_t_comp_l" && "text-pink-400")}
                >
                  <BadgeAlert size={16} className="mr-1 text-pink-400" />
                  {models.aleria_t_comp_l}
                </MenubarItem>

                <MenubarSeparator />

                <MenubarItem
                  onClick={() => setModel("aleria_t_comp2_2_5")}
                  className={cn(
                    model === "aleria_t_comp2_2_5" && "text-pink-400",
                  )}
                >
                  <BadgeAlert size={16} className="mr-1 text-pink-400" />
                  {models.aleria_t_comp2_2_5}
                </MenubarItem>
                <MenubarItem
                  onClick={() => setModel("aleria_t_comp2_l")}
                  className={cn(
                    model === "aleria_t_comp2_l" && "text-pink-400",
                  )}
                >
                  <BadgeAlert size={16} className="mr-1 text-pink-400" />
                  {models.aleria_t_comp2_l}
                </MenubarItem>
              </MenubarSubContent>
            </MenubarSub>
            <MenubarSeparator />
          </>
        )}
        <MenubarItem asChild>
          <Link href="/settings">
            <SettingsIcon size={16} className="mr-1" />
            Settings
          </Link>
        </MenubarItem>
        <MenubarItem asChild>
          <Link href="/me/devices">
            <TabletSmartphone size={16} className="mr-1" />
            Devices
          </Link>
        </MenubarItem>
        <MenubarSeparator />
        <MenubarItem onClick={async () => await logout()}>
          <LogOut size={16} className="mr-1" /> Logout
        </MenubarItem>
      </MenubarContent>
    </MenubarMenu>
  );
};

export function Header({
  workspaces,
  books,
  user,
}: {
  workspaces: Workspace[];
  books: Book[];
  user: User;
  menus: Menu[];
}) {
  const pathname = usePathname();

  return (
    <header className="bg-background fixed left-0 right-0 top-0 z-50">
      {/* <Warning /> */}
      <div className="flex w-screen items-center justify-between px-1 md:container md:px-5">
        <Menubar className="space-x-0 rounded-none border-none bg-transparent">
          <MenubarMenu>
            <MenubarLabel className="shrink-0">
              <>
                <Link
                  className={cn(
                    "hidden md:inline-block",
                    pathname.startsWith("/feed") && "text-primary",
                  )}
                  href="/feed"
                >
                  aleria
                </Link>
                <Link className="md:hidden" href="/feed">
                  <Image src={aleria} height={20} width={20} alt="logo" />
                </Link>
              </>
            </MenubarLabel>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarTrigger
              className={cn(
                pathname.startsWith("/workspaces") && "text-primary",
              )}
            >
              workspaces
            </MenubarTrigger>
            <MenubarContent className="bg-background scrollbar-hidden max-h-96 w-48 overflow-scroll md:w-96">
              <MenubarItem asChild>
                <Link href="/workspaces/create">
                  <span className="mr-3 text-center">
                    <Plus size={16} />
                  </span>
                  add new workspace
                </Link>
              </MenubarItem>

              {workspaces.length > 0 && <MenubarSeparator />}

              {workspaces.map((workspace) => {
                const icon = workspace.status
                  ? IconByStatus[workspace.status]
                  : null;

                return (
                  <MenubarItem key={workspace.id} asChild>
                    <Link
                      href={`/workspaces/${workspace.id}`}
                      className={cn(
                        pathname.startsWith(`/workspaces/${workspace.id}`) &&
                          "text-primary",
                      )}
                    >
                      <span className="mr-3 text-center">{icon}</span>
                      {workspace.name}
                    </Link>
                  </MenubarItem>
                );
              })}
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarLabel
              className={cn(
                "truncate",
                pathname.startsWith("/dataroom") && "text-primary",
              )}
              asChild
            >
              <Link href="/dataroom">dataroom</Link>
            </MenubarLabel>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarLabel
              className={cn(
                "hidden md:block",
                pathname.startsWith("/calendar") && "text-primary",
              )}
              asChild
            >
              <Link href="/calendar">calendar</Link>
            </MenubarLabel>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarLabel
              className={cn(
                "hidden sm:block",
                pathname.startsWith("/notes") && "text-primary",
              )}
              asChild
            >
              <Link href="/notes">notes</Link>
            </MenubarLabel>
          </MenubarMenu>
          {whitelist.includes(user.email) && (
            <MenubarMenu>
              <MenubarTrigger
                className={cn(
                  "hidden sm:block",
                  pathname.startsWith("/books") && "text-primary",
                )}
              >
                books
              </MenubarTrigger>
              <MenubarContent className="bg-background scrollbar-hidden max-h-96 w-48 overflow-scroll md:w-96">
                <MenubarItem asChild>
                  <Link href="/books/create">
                    <span className="mr-3 text-center">
                      <Plus size={16} />
                    </span>
                    create book
                  </Link>
                </MenubarItem>

                {books.length > 0 && <MenubarSeparator />}

                {books.map((book) => {
                  return (
                    <MenubarItem key={book.id} asChild>
                      <Link
                        href={`/books/${book.id}`}
                        className={cn(
                          pathname.startsWith(`/books/${book.id}`) &&
                            "text-primary",
                        )}
                      >
                        {book.title}
                      </Link>
                    </MenubarItem>
                  );
                })}
              </MenubarContent>
            </MenubarMenu>
          )}
          {/* /More menu */}
          <MenubarMenu>
            <MenubarTrigger className="sm:hidden" asChild>
              <button>
                <MoreHorizontal size={18} />
              </button>
            </MenubarTrigger>

            <MenubarContent className="bg-background scrollbar-hidden max-h-96 w-48 overflow-scroll md:w-44">
              {/* <MenubarSub>
                <MenubarSubTrigger>workspaces</MenubarSubTrigger>
                <MenubarSubContent className="bg-background">
                  <MenubarItem asChild>
                    <Link href="/workspaces/create">
                      <span className="mr-3 text-center">
                        <Plus size={16} />
                      </span>
                      add new workspace
                    </Link>
                  </MenubarItem>

                  {workspaces.length > 0 && <MenubarSeparator />}

                  {workspaces.map((workspace) => {
                    const icon = workspace.status
                      ? IconByStatus[workspace.status]
                      : null;

                    return (
                      <MenubarItem key={workspace.id} asChild>
                        <Link
                          href={`/workspaces/${workspace.id}`}
                          className={cn(
                            pathname.startsWith(
                              `/workspaces/${workspace.id}`,
                            ) && "text-primary",
                          )}
                        >
                          <span className="mr-3 text-center">{icon}</span>
                          {workspace.name}
                        </Link>
                      </MenubarItem>
                    );
                  })}
                </MenubarSubContent>
              </MenubarSub>
              <MenubarItem asChild></MenubarItem>

              <MenubarItem asChild>
                <Link
                  href={`/dataroom`}
                  className={cn(
                    pathname.startsWith(`/dataroom`) && "text-primary",
                  )}
                >
                  dataroom
                </Link>
              </MenubarItem> */}
              <MenubarItem asChild>
                <Link
                  href={`/calendar`}
                  className={cn(
                    pathname.startsWith(`/calendar`) && "text-primary",
                  )}
                >
                  calendar
                </Link>
              </MenubarItem>

              <MenubarItem asChild>
                <Link
                  href={`/notes`}
                  className={cn(
                    pathname.startsWith(`/notes`) && "text-primary",
                  )}
                >
                  notes
                </Link>
              </MenubarItem>

              {whitelist.includes(user.email) && (
                <MenubarSub>
                  <MenubarSubTrigger>books</MenubarSubTrigger>
                  <MenubarSubContent
                    className="bg-background"
                    sideOffset={-150}
                    alignOffset={200}
                  >
                    <MenubarItem asChild>
                      <Link href="/books/create">
                        <span className="mr-3 text-center">
                          <Plus size={16} />
                        </span>
                        create book
                      </Link>
                    </MenubarItem>

                    {books.length > 0 && <MenubarSeparator />}

                    {books.map((book) => {
                      return (
                        <MenubarItem key={book.id} asChild>
                          <Link
                            href={`/books/${book.id}`}
                            className={cn(
                              pathname.startsWith(`/books/${book.id}`) &&
                                "text-primary",
                            )}
                          >
                            {book.title}
                          </Link>
                        </MenubarItem>
                      );
                    })}
                  </MenubarSubContent>
                </MenubarSub>
              )}
            </MenubarContent>
          </MenubarMenu>
        </Menubar>
        <Menubar className="rounded-none border-none bg-transparent">
          <Connecting />
          <UserMenu user={user} />
        </Menubar>
      </div>
    </header>
  );
}
