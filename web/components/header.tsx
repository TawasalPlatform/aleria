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
import { useTranslations } from "@/i18n/provider";
import { setLanguage } from "@/i18n/settings";
import { useModel } from "@/lib/model-context";
import useServerAction from "@/lib/useServerAction";
import { cn } from "@/lib/utils";
import aleria from "@/public/aleria.svg";
import adaa_gov_ae from "@/public/domains/adaa.gov.ae.svg";
import aldar_com from "@/public/domains/aldar.com.svg";
import irh_ae from "@/public/domains/irh.ae.svg";
import { ExtendedWorkspace, Model, UserWithRoles } from "@aleria/db";
import {
  BadgeAlert,
  BadgeCheck,
  Ban,
  ChevronRight,
  GanttChart,
  LanguagesIcon,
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
  Users2,
} from "lucide-react";
import { useTheme } from "next-themes";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Badge } from "./ui/badge";
// import { Warning } from "../components/chat/warning";

export const pendingBadge = (
  <span className="relative ms-1 flex h-1.5 w-1.5 items-center justify-center">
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

const models: Partial<Record<Model, string>> = {
  aleria: "aleria",
  qwen2_5: "aleria medium",
  llama: "aleria big (experimental)",
  aleria_code: "aleria code (experimental)",
  // fix: remove this shit
  aleria_th: "aleria th (experimental)",
  aleria_thx: "aleria thx (experimental)",
  aleria_thxl: "aleria thxl (experimental)",
};

const UserMenu = ({ user }: { user: UserWithRoles }) => {
  const t = useTranslations();
  const pathname = usePathname();

  const { setTheme } = useTheme();
  const { model, setModel } = useModel();
  const [logout, isLoading] = useServerAction<void, void>(signOut);

  return (
    <MenubarMenu>
      <MenubarTrigger disabled={isLoading} className="px-0">
        <div className="flex items-center gap-1 rounded-full">
          {model === "qwen2_5" && (
            <BadgeCheck size={16} className="me-1 text-green-700" />
          )}
          {model === "llama" && (
            <BadgeAlert size={16} className="me-1 text-blue-500" />
          )}
          {model === "aleria_th" && (
            <BadgeAlert size={16} className="me-1 text-pink-400" />
          )}
          {model.startsWith("aleria_thx") && (
            <BadgeAlert size={16} className="me-1 text-red-500" />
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
            <Sun size={16} className="sensitive-icon me-1 block dark:hidden" />
            <Moon size={16} className="sensitive-icon me-1 hidden dark:block" />
            {t.toggleTheme}
          </MenubarSubTrigger>
          <MenubarSubContent className="bg-background">
            <MenubarItem onClick={() => setTheme("light")}>
              <Sun size={16} className="sensitive-icon me-1" /> {t.themeLight}
            </MenubarItem>
            <MenubarItem onClick={() => setTheme("dark")}>
              <Moon size={16} className="sensitive-icon me-1" /> {t.themeDark}
            </MenubarItem>
            <MenubarItem onClick={() => setTheme("system")}>
              <Settings size={16} className="sensitive-icon me-1" />{" "}
              {t.themeSystem}
            </MenubarItem>
          </MenubarSubContent>
        </MenubarSub>
        <MenubarSeparator />
        {(whitelist.includes(user.email) ||
          user.roles.includes("model_selector")) && (
          <>
            <MenubarSub>
              <MenubarSubTrigger>
                {model === "aleria" && (
                  <BadgeCheck size={16} className="text-primary me-1" />
                )}
                {model === "aleria_code" && (
                  <BadgeCheck size={16} className="me-1 text-orange-500" />
                )}
                {model === "qwen2_5" && (
                  <BadgeCheck size={16} className="me-1 text-green-700" />
                )}
                {model === "llama" && (
                  <BadgeAlert size={16} className="me-1 text-blue-500" />
                )}
                {model === "aleria_th" && (
                  <BadgeAlert size={16} className="me-1 text-pink-400" />
                )}
                {model.startsWith("aleria_thx") && (
                  <BadgeAlert size={16} className="me-1 text-red-500" />
                )}
                {models[model]}
              </MenubarSubTrigger>
              <MenubarSubContent className="bg-background">
                <MenubarItem
                  onClick={() => setModel("aleria")}
                  className={cn(model === "aleria" && "text-primary")}
                >
                  <BadgeCheck size={16} className="text-primary me-1" />
                  {models.aleria}
                </MenubarItem>

                <MenubarItem
                  onClick={() => setModel("qwen2_5")}
                  className={cn(model === "qwen2_5" && "text-green-700")}
                >
                  <BadgeCheck size={16} className="me-1 text-green-700" />
                  {models.qwen2_5}
                </MenubarItem>
                <MenubarItem
                  onClick={() => setModel("llama")}
                  className={cn(model === "llama" && "text-blue-500")}
                >
                  <BadgeAlert size={16} className="me-1 text-blue-500" />
                  {models.llama}
                </MenubarItem>

                <MenubarItem
                  onClick={() => setModel("aleria_code")}
                  className={cn(model === "aleria_code" && "text-orange-500")}
                >
                  <BadgeAlert size={16} className="me-1 text-orange-500" />
                  {models.aleria_code}
                </MenubarItem>

                <MenubarSeparator />

                <MenubarItem
                  onClick={() => setModel("aleria_th")}
                  className={cn(model === "aleria_th" && "text-pink-400")}
                >
                  <BadgeAlert size={16} className="me-1 text-pink-400" />
                  {models.aleria_th}
                </MenubarItem>
                <MenubarItem
                  onClick={() => setModel("aleria_thx")}
                  className={cn(model === "aleria_thx" && "text-red-500")}
                >
                  <BadgeAlert size={16} className="me-1 text-red-500" />
                  {models.aleria_thx}
                </MenubarItem>
                {/* <MenubarItem
                  onClick={() => setModel("aleria_thxl")}
                  className={cn(model === "aleria_thxl" && "text-red-500")}
                >
                  <BadgeAlert size={16} className="me-1 text-red-500" />
                  {models.aleria_thxl}
                </MenubarItem> */}
              </MenubarSubContent>
            </MenubarSub>
            <MenubarSeparator />
          </>
        )}
        <MenubarItem asChild>
          <Link href="/teams">
            <Users2 size={16} className="me-1" />
            {t.teams}
          </Link>
        </MenubarItem>
        <MenubarItem asChild>
          <Link href="/settings">
            <SettingsIcon size={16} className="me-1" />
            {t.settings}
          </Link>
        </MenubarItem>
        <MenubarItem asChild>
          <Link href="/me/devices">
            <TabletSmartphone size={16} className="me-1" />
            {t.devices}
          </Link>
        </MenubarItem>
        <MenubarSeparator />
        <MenubarSub>
          <MenubarSubTrigger>
            <LanguagesIcon size={16} className="sensitive-icon me-1" />
            Language
          </MenubarSubTrigger>
          <MenubarSubContent className="bg-background">
            <MenubarItem onClick={() => setLanguage("en", pathname)}>
              English
            </MenubarItem>
            <MenubarItem onClick={() => setLanguage("ar", pathname)}>
              العربية
            </MenubarItem>
          </MenubarSubContent>
        </MenubarSub>
        <MenubarSeparator />
        <MenubarItem onClick={async () => await logout()}>
          <LogOut size={16} className="me-1" /> {t.logout}
        </MenubarItem>
      </MenubarContent>
    </MenubarMenu>
  );
};

export function Header({
  workspaces,
  user,
}: {
  workspaces: ExtendedWorkspace[];
  user: UserWithRoles;
}) {
  const t = useTranslations();
  const pathname = usePathname();
  const [, domain] = user.email.split("@");
  const isWithLogo =
    domain === "adaa.gov.ae" ||
    user.email === "irh_demo@aleria.cloud" ||
    domain === "aldar.com";

  return (
    <header className="bg-background fixed left-0 right-0 top-0 z-50">
      <div
        className={cn(
          "grid w-screen grid-cols-3 items-center justify-between md:container md:px-5",
          isWithLogo && "grid-cols-2 md:grid-cols-3",
        )}
      >
        {!isWithLogo && (
          <>
            <Link
              href="/feed"
              className={cn(
                "hidden md:inline-block",
                "text-sm font-medium",
                pathname === "/feed" && "text-primary",
              )}
            >
              aleria
            </Link>
            <Link className="pl-4 md:hidden" href="/feed">
              <Image src={aleria} height={20} width={20} alt="logo" />
            </Link>
          </>
        )}

        <Menubar
          className={cn(
            "space-x-0 rounded-none border-none bg-transparent pl-0 text-center",
            !isWithLogo && "justify-center",
          )}
        >
          {isWithLogo && (
            <MenubarMenu>
              <MenubarLabel className="shrink-0 pl-4 md:pl-0">
                <>
                  <Link
                    className={cn(
                      "hidden md:inline-block",
                      pathname.startsWith("/feed") && "text-primary",
                    )}
                    href="/feed"
                  >
                    {t.aleria}
                  </Link>
                  <Link className="md:hidden" href="/feed">
                    <Image src={aleria} height={20} width={20} alt="logo" />
                  </Link>
                </>
              </MenubarLabel>
            </MenubarMenu>
          )}

          <MenubarMenu>
            <MenubarTrigger
              className={cn(
                pathname.startsWith("/workspaces") && "text-primary",
              )}
            >
              {t.workspaces}
            </MenubarTrigger>
            <MenubarContent className="bg-background scrollbar-hidden max-h-96 w-48 overflow-scroll md:w-96">
              <MenubarItem asChild>
                <Link href="/workspaces/create">
                  <span className="me-3 text-center">
                    <Plus size={16} />
                  </span>
                  {t.addNewWorkspace}
                </Link>
              </MenubarItem>

              {workspaces.length > 0 && <MenubarSeparator />}

              {workspaces.map((workspace) => {
                const icon = workspace.status
                  ? IconByStatus[workspace.status]
                  : null;
                const isShared = user.id !== workspace?.userId;

                return (
                  <MenubarItem key={workspace.id} asChild>
                    <Link
                      href={`/workspaces/${workspace.status === "pending" ? "sources/" : ""}${workspace.id}`}
                      className={cn(
                        pathname.startsWith(`/workspaces/${workspace.id}`) &&
                          "text-primary",
                        "flex items-center justify-between",
                      )}
                    >
                      <div className="flex items-center">
                        <span className="me-3 text-center">{icon}</span>
                        {workspace.name}
                      </div>
                      {isShared && (
                        <Badge
                          className="mx-1 flex justify-end font-normal md:visible"
                          variant="outline"
                        >
                          {t.shared}
                        </Badge>
                      )}
                    </Link>
                  </MenubarItem>
                );
              })}
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarLabel
              className={cn(pathname.startsWith("/dataroom") && "text-primary")}
              asChild
            >
              <Link href="/dataroom">{t.dataroom}</Link>
            </MenubarLabel>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarLabel
              className={cn(
                "hidden sm:block",
                pathname.startsWith("/calendar") && "text-primary",
              )}
              asChild
            >
              <Link href="/calendar">{t.calendar}</Link>
            </MenubarLabel>
          </MenubarMenu>
          {/* todo: release mail */}
          {/* <MenubarMenu>
            <MenubarLabel
              className={cn(
                "hidden md:block",
                pathname.startsWith("/mail") && "text-primary",
              )}
              asChild
            >
              <Link href="/mail">{t.mail}</Link>
            </MenubarLabel>
          </MenubarMenu> */}
          <MenubarMenu>
            <MenubarLabel
              className={cn(
                "hidden sm:block",
                pathname.startsWith("/notes") && "text-primary",
              )}
              asChild
            >
              <Link href="/notes">{t.notes}</Link>
            </MenubarLabel>
          </MenubarMenu>

          {/* {(whitelist.includes(user.email) || user.roles.includes("books")) && (
            <MenubarMenu>
              <MenubarTrigger
                className={cn(
                  "hidden sm:block",
                  pathname.startsWith("/books") && "text-primary",
                )}
              >
                {t.books}
              </MenubarTrigger>
              <MenubarContent className="bg-background scrollbar-hidden max-h-96 w-48 overflow-scroll md:w-96">
                <MenubarItem asChild>
                  <Link href="/books/create">
                    <span className="me-3 text-center">
                      <Plus size={16} />
                    </span>
                    {t.createBook}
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
          )} */}

          {/* /More menu */}
          <MenubarMenu>
            <MenubarTrigger className="z-10 sm:hidden" asChild>
              <button>
                <MoreHorizontal size={18} />
              </button>
            </MenubarTrigger>

            <MenubarContent className="bg-background scrollbar-hidden z-10 max-h-96 w-48 overflow-scroll md:w-44">
              <MenubarItem asChild>
                <Link
                  href={`/calendar`}
                  className={cn(
                    pathname.startsWith(`/calendar`) && "text-primary",
                  )}
                >
                  {t.calendar}
                </Link>
              </MenubarItem>

              {/* todo: release mail xd we kinda did it */}
              {/* <MenubarItem asChild>
                <Link
                  href={`/mail`}
                  className={cn(pathname.startsWith(`/mail`) && "text-primary")}
                >
                  {t.mail}
                </Link>
              </MenubarItem> */}

              <MenubarItem asChild>
                <Link
                  href={`/notes`}
                  className={cn(
                    pathname.startsWith(`/notes`) && "text-primary",
                  )}
                >
                  {t.notes}
                </Link>
              </MenubarItem>

              {/* {whitelist.includes(user.email) && (
                <MenubarSub>
                  <MenubarSubTrigger>{t.books}</MenubarSubTrigger>
                  <MenubarSubContent
                    className="bg-background"
                    sideOffset={-150}
                    alignOffset={200}
                  >
                    <MenubarItem asChild>
                      <Link href="/books/create">
                        <span className="me-3 text-center">
                          <Plus size={16} />
                        </span>
                        {t.createBook}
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
              )} */}
            </MenubarContent>
          </MenubarMenu>
        </Menubar>

        {domain === "adaa.gov.ae" && (
          <Image
            src={adaa_gov_ae}
            height={0}
            width={156}
            alt="adaa.gov.ae"
            className="mx-auto hidden md:block dark:invert"
          />
        )}

        {domain === "aldar.com" && (
          <Image
            src={aldar_com}
            height={31}
            width={0}
            alt="aldar.com"
            className="mx-auto hidden md:block dark:invert"
          />
        )}

        {user.email === "irh_demo@aleria.cloud" && (
          <Image
            src={irh_ae}
            height={0}
            width={120}
            alt="irh.ae"
            className="mx-auto hidden md:block dark:invert"
          />
        )}

        <div className="flex w-full basis-1/3 justify-end pr-4 md:pr-0">
          <Connecting />
          <Menubar className="items-end rounded-none border-none bg-transparent">
            <UserMenu user={user} />
          </Menubar>
        </div>
      </div>
    </header>
  );
}
