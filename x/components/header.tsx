"use client";

import { signOut } from "@/app/auth/actions";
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
import useServerAction from "@/lib/useServerAction";
import { cn } from "@/lib/utils";
import aleria from "@/public/aleria.svg";
import adaa_gov_ae from "@/public/domains/adaa.gov.ae.svg";
import aldar_com from "@/public/domains/aldar.com.svg";
import irh_ae from "@/public/domains/irh.ae.svg";
import { ExtendedTeam, ExtendedUser } from "@aleria/db";
import {
  LanguagesIcon,
  LogOut,
  Moon,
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

const UserMenu = ({ user }: { user: ExtendedUser }) => {
  const t = useTranslations();
  const pathname = usePathname();

  const { setTheme } = useTheme();
  const [logout, isLoading] = useServerAction<void, void>(signOut);

  return (
    <MenubarMenu>
      <MenubarTrigger disabled={isLoading} className="px-0">
        <div className="flex items-center gap-1 rounded-full">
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
          <Link href="/settings/devices">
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
  teams,
  user,
}: {
  teams: ExtendedTeam[];
  user: ExtendedUser;
}) {
  const t = useTranslations();
  const pathname = usePathname();
  const [, domain] = user.email.split("@");

  const { teamId } = user.teams[0];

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
            <div
              className={cn(
                "hidden items-center gap-1 md:flex",
                "text-sm font-medium",
              )}
            >
              <Link href={`/feed`}>
                <span
                  className={cn(pathname.includes("/feed") && "text-primary")}
                >
                  aleria
                </span>
              </Link>
              {"/"} x
            </div>
            <Link className="pl-4 md:hidden" href="/feed">
              <Image src={aleria} height={20} width={20} alt="logo" />
            </Link>
          </>
        )}

        {teamId ? (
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
                  pathname.includes("/workflows") && "text-primary",
                )}
                asChild
              >
                <Link href={`/${teamId}/workflows`}>workflows</Link>
              </MenubarLabel>
              <MenubarLabel
                className={cn(pathname.includes("/runs") && "text-primary")}
                asChild
              >
                <Link href={`/${teamId}/runs`}>runs</Link>
              </MenubarLabel>
            </MenubarMenu>
          </Menubar>
        ) : (
          <div />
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
