"use client";

import { createNewAgent } from "@/app/actions";
import { AgentLink } from "@/components/sidebar/agent-link";
import { UserMenu } from "@/components/sidebar/user-menu";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Agent } from "@/types/common";
import { ChevronRight, SidebarIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

import LogoText from "@/app/text-logo";
import logo from "@/public/aleria.svg";

export function Sidebar({ agents, email }: { agents: Agent[]; email: string }) {
  const { back } = useRouter();

  const groupedAgents = agents?.reduce(
    (acc, agent) => {
      if (acc.length) {
        const lastGroup = acc[acc.length - 1];
        if (isAgent(lastGroup)) {
          if (
            new Date(lastGroup.agent.createdAt ?? "").toDateString() ===
            new Date(agent.createdAt ?? "").toDateString()
          ) {
            return [...acc, { agent }];
          }
        }
      }
      return [...acc, { title: createTitle(agent) }, { agent: agent }];
    },
    [] as ({ agent: Agent } | { title: string })[],
  );

  function isAgent(
    group: { agent: Agent } | { title: string },
  ): group is { agent: Agent } {
    return "agent" in group;
  }

  return (
    <div className="flex flex-col w-full h-full border-r">
      <div className="px-4 py-1 border-b border-border/50 flex items-center gap-2 mb-2">
        <Button
          size="icon"
          variant="ghost"
          className="flex md:hidden"
          onClick={back}
        >
          <SidebarIcon size={20} />
        </Button>
        <Link
          href="/"
          className="md:ml-2 md:text-2xl py-2 text-lg font-bold items-center flex gap-3"
        >
          <Image src={logo} width={22} height={24} alt="Aleria" />
          <LogoText className="dark:fill-white" height={18} />
        </Link>
      </div>
      <form className="px-6">
        <button
          formAction={createNewAgent}
          className="mb-2 mt-3 flex justify-between group cursor-pointer"
        >
          <div className="flex gap-1 font-semibold items-center">
            Create agent
            <ChevronRight
              size={20}
              className="group-hover:translate-x-1 transition-transform"
            />
          </div>
        </button>
      </form>
      <ScrollArea className="flex flex-col px-2">
        {groupedAgents?.map((group) =>
          isAgent(group) ? (
            <AgentLink href={`/agents/${group.agent.id}`} key={group.agent.id}>
              {group.agent.name}
            </AgentLink>
          ) : (
            <div
              key={group.title}
              className="pt-6 pb-1 px-4 text-xs text-gray-400"
            >
              {group.title}
            </div>
          ),
        )}
      </ScrollArea>
      <div className="text-center p-2 mt-auto">
        <Badge className="text-xs mb-3">aleria v{packageVersion()}</Badge>
        <UserMenu email={email} />
      </div>
    </div>
  );
}

function packageVersion() {
  return `${process.env.NEXT_PUBLIC_VERSION}`;
}

function createTitle(agent: Agent): string {
  return new Date(agent.createdAt ?? "").toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    weekday: "short",
  });
}
