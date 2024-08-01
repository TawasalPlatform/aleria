"use client";

import { createNewAgent } from "@/app/actions";
import { signOut } from "@/app/auth/actions";
import { whitelist } from "@/app/auth/whitelist";
import { Connecting } from "@/components/connecting";
import { Badge } from "@/components/ui/badge";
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
import { Agent, User, Workspace } from "@/types/common";
import groupBy from "lodash/groupBy";
import {
  BadgeAlert,
  BadgeCheck,
  Ban,
  ChevronRight,
  Loader2,
  LogOut,
  Moon,
  Plus,
  Settings,
  Sun,
  TabletSmartphone,
  User2,
} from "lucide-react";
import { useTheme } from "next-themes";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo } from "react";

function createTitle(agent: Agent): string {
  return new Date(agent.createdAt ?? "").toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    weekday: "short",
  });
}

function groupByDateTitle(agents: Agent[]) {
  return groupBy(agents, (agent) => {
    return createTitle(agent);
  });
}

const pendingBadge = (
  <span className="relative ml-1 flex h-1.5 w-1.5 items-center justify-center">
    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75"></span>
    <span className="relative inline-flex h-1 w-1 rounded-full bg-blue-500"></span>
  </span>
);

const IconByStatus = {
  pending: pendingBadge,
  completed: <ChevronRight size={14} />,
  failed: <Ban size={14} className="text-red-500" />,
  executing: <Loader2 size={14} className="text-primary animate-spin" />,
};

const UserMenu = ({ user }: { user: User }) => {
  const { setTheme } = useTheme();
  const { model, setModel } = useModel();
  const [logout, isLoading] = useServerAction<void, void>(signOut);

  return (
    <MenubarMenu>
      <MenubarTrigger disabled={isLoading}>
        <div className="flex items-center gap-1">
          {model === "deepseek" && (
            <BadgeAlert size={16} className="mr-1 text-orange-400" />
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
        <MenubarSub>
          <MenubarSubTrigger>
            <Sun size={16} className="mr-1 block dark:hidden" />
            <Moon size={16} className="mr-1 hidden dark:block" />
            Toggle theme
          </MenubarSubTrigger>
          <MenubarSubContent className="bg-background">
            <MenubarItem onClick={() => setTheme("light")}>
              <Sun size={16} className="mr-1" /> Light
            </MenubarItem>
            <MenubarItem onClick={() => setTheme("dark")}>
              <Moon size={16} className="mr-1" /> Dark
            </MenubarItem>
            <MenubarItem onClick={() => setTheme("system")}>
              <Settings size={16} className="mr-1" /> System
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
                {model === "deepseek" && (
                  <BadgeAlert size={16} className="mr-1 text-orange-400" />
                )}
                {model === "aleria" ? "aleria" : "aleria A"}
              </MenubarSubTrigger>
              <MenubarSubContent className="bg-background">
                <MenubarItem
                  onClick={() => setModel("aleria")}
                  className={cn(model === "aleria" && "text-primary")}
                >
                  <BadgeCheck size={16} className="text-primary mr-1" />
                  aleria (best & stable)
                </MenubarItem>
                <MenubarItem
                  onClick={() => setModel("deepseek")}
                  className={cn(model === "deepseek" && "text-orange-400")}
                >
                  <BadgeAlert size={16} className="mr-1 text-orange-400" />{" "}
                  aleria A (experimental)
                </MenubarItem>
              </MenubarSubContent>
            </MenubarSub>
            <MenubarSeparator />
          </>
        )}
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
  agents,
  user,
  workspaces,
}: {
  workspaces: Workspace[];
  agents: Agent[];
  user: User;
}) {
  const pathname = usePathname();
  const groupedAgents = useMemo(() => groupByDateTitle(agents), [agents]);

  return (
    <header className="bg-background/80 fixed left-0 right-0 top-0 z-50 backdrop-blur-lg">
      <div className="flex w-screen items-center justify-between px-0 md:container md:px-5">
        <Menubar className="rounded-none border-none bg-transparent">
          <MenubarMenu>
            <MenubarLabel>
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
                <Link className="flex shrink-0 md:hidden" href="/feed">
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
              Workspaces
            </MenubarTrigger>
            <MenubarContent className="bg-background scrollbar-hidden max-h-96 w-96 overflow-scroll">
              <MenubarItem asChild>
                <Link href="/workspaces/create">
                  <span className="mr-3 text-center">
                    <Plus size={16} />
                  </span>
                  Add New Workspace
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
            <MenubarTrigger
              className={cn(pathname.startsWith("/agents") && "text-primary")}
            >
              Agents
            </MenubarTrigger>
            <MenubarContent className="bg-background scrollbar-hidden max-h-96 w-96 overflow-scroll">
              <MenubarItem onClick={async () => await createNewAgent()}>
                <span className="mr-3 text-center">
                  <Plus size={16} />
                </span>
                Add New Agent
              </MenubarItem>
              {agents.length > 0 && <MenubarSeparator />}
              {Object.entries(groupedAgents).map(([date, agents]) => {
                return (
                  <div key={date} className="mb-2">
                    <MenubarItem disabled className="text-xs text-gray-400">
                      {date}
                    </MenubarItem>
                    {agents.map((agent: Agent) => (
                      <MenubarSub key={agent.id}>
                        <MenubarSubTrigger inset>
                          <Link
                            href={`/agents/${agent.id}`}
                            className={cn(
                              pathname.startsWith(`/agents/${agent.id}`) &&
                                "text-primary",
                            )}
                          >
                            {agent.name}

                            {user.id !== agent.userId && (
                              <Badge
                                className="ml-1 font-normal"
                                variant="outline"
                              >
                                shared
                              </Badge>
                            )}
                          </Link>
                        </MenubarSubTrigger>
                        <MenubarSubContent className="bg-background">
                          <MenubarItem>
                            <Link href={`/agents/${agent.id}/dataroom`}>
                              Data Room
                            </Link>
                          </MenubarItem>
                          <MenubarItem>
                            <Link href={`/agents/${agent.id}/edit`}>Edit</Link>
                          </MenubarItem>
                        </MenubarSubContent>
                      </MenubarSub>
                    ))}
                  </div>
                );
              })}
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarLabel
              className={cn(pathname.startsWith("dataroom") && "text-primary")}
              asChild
            >
              <Link href="/dataroom">Data Room</Link>
            </MenubarLabel>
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
