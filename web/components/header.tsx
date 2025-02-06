"use client";

import { signOut } from "@/app/auth/actions";
import { whitelist } from "@/app/auth/whitelist";
import { Orb } from "@/components/chat/orb";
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
import { useSettings } from "@/lib/settings-provider";
import useServerAction from "@/lib/useServerAction";
import { cn } from "@/lib/utils";
import aleria from "@/public/aleria.svg";
import adaa_gov_ae from "@/public/domains/adaa.gov.ae.svg";
import aldar_com from "@/public/domains/aldar.com.svg";
import diwan_gov_ae from "@/public/domains/diwan.gov.ae.svg";
import irh_ae from "@/public/domains/irh.ae.svg";
import masdar_ae from "@/public/domains/masdar.ae.svg";
import rakez_com from "@/public/domains/rakez.com.svg";
import { ExtendedWorkspace, Model, UserRoles, UserWithRoles } from "@aleria/db";
import { Slot } from "@radix-ui/react-slot";
import {
  BadgeAlert,
  BadgeCheck,
  LanguagesIcon,
  LogOut,
  Moon,
  MoreHorizontal,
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
// import { Warning } from "../components/chat/warning";

const models: Partial<
  Record<
    Model,
    { name: string; color: string; icon: JSX.Element; role?: UserRoles }
  >
> = {
  aleria: {
    name: "aleria",
    color: "text-primary",
    icon: <BadgeCheck size={16} className="text-primary" />,
  },
  qwen2_5: {
    name: "aleria medium",
    color: "text-green-700",
    icon: <BadgeCheck size={16} className="text-green-700" />,
  },
  llama: {
    name: "aleria big (experimental)",
    color: "text-blue-500",
    icon: <BadgeAlert size={16} className="text-blue-500" />,
  },
  aleria_th: {
    name: "aleria th (experimental)",
    color: "text-pink-400",
    icon: <BadgeAlert size={16} className="text-pink-400" />,
  },
  aleria_thx: {
    name: "aleria thx (experimental)",
    color: "text-red-500",
    icon: <BadgeAlert size={16} className="text-red-500" />,
  },
  aleria_exp: {
    name: "aleria experimental",
    color: "text-red-600",
    icon: <BadgeAlert size={16} className="text-red-600" />,
    role: "deepthinker",
  },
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
          {models[model] && model !== "aleria" && models[model].icon}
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
                <Slot className="me-1">
                  {models[model] && models[model].icon}
                </Slot>
                {models[model] && models[model].name}
              </MenubarSubTrigger>
              <MenubarSubContent className="bg-background">
                {Object.entries(models).map(([name, config]) => {
                  const shouldShow =
                    !config.role || user.roles.includes(config.role);
                  return shouldShow ? (
                    <MenubarItem
                      key={name}
                      onClick={() => setModel(name as Model)}
                      className={cn(model === name && config.color)}
                    >
                      <Slot className="me-1">{config.icon}</Slot>
                      {config.name}
                    </MenubarItem>
                  ) : null;
                })}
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
  const { subscription } = useSettings();

  const [, domain] = user.email.split("@");
  const isWithLogo =
    domain === "adaa.gov.ae" ||
    user.email === "irh_demo@aleria.cloud" ||
    domain === "aldar.com" ||
    domain === "masdar.ae" ||
    domain === "rakez.com" ||
    domain === "diwan.gov.ae";

  return (
    <header className="bg-background fixed left-0 right-0 top-0 z-50">
      <div
        className={cn(
          "grid w-screen grid-cols-3 items-center justify-between md:container md:px-5",
          isWithLogo && "grid-cols-2 md:grid-cols-3",
        )}
      >
        <div className="relative flex items-center gap-1">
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
        </div>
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
            <MenubarLabel
              className={cn(
                pathname.startsWith("/workspaces") && "text-primary",
              )}
              asChild
            >
              <Link href="/workspaces">{t.workspaces}</Link>
            </MenubarLabel>
          </MenubarMenu>

          <MenubarMenu>
            <MenubarLabel
              className={cn(pathname.startsWith("/dataroom") && "text-primary")}
              asChild
            >
              <Link href="/dataroom">{t.dataroom}</Link>
            </MenubarLabel>
          </MenubarMenu>
          {subscription !== "lite" && subscription !== "pro" && (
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
          )}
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
            </MenubarContent>
          </MenubarMenu>
        </Menubar>
        {user.roles.includes("orb") && (
          <div className="absolute -bottom-16 left-0 right-0">
            <div className="mx-auto h-16 w-16">
              <Orb />
            </div>
          </div>
        )}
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

        {domain === "masdar.ae" && (
          <Image
            src={masdar_ae}
            height={31}
            width={0}
            alt="masdar.ae"
            className="mx-auto hidden md:block"
          />
        )}

        {domain === "rakez.com" && (
          <Image
            src={rakez_com}
            height={31}
            width={0}
            alt="rakez.com"
            className="mx-auto hidden md:block"
          />
        )}

        {domain === "diwan.gov.ae" && (
          <Image
            src={diwan_gov_ae}
            height={31}
            width={0}
            alt="diwan.gov.ae"
            className="mx-auto hidden md:block"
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
