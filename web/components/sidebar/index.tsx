import { createNewAgent } from "@/app/actions";
import { AgentLink } from "@/components/sidebar/agent-link";
import { UserMenu } from "@/components/sidebar/user-menu";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Agent, User } from "@/types/common";
import groupBy from "lodash/groupBy";
import { ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import TextLogo from "@/app/text-logo";
import { Connecting } from "@/components/sidebar/connecting";
import logo from "@/public/aleria.svg";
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

export function Sidebar({ agents, user }: { agents: Agent[]; user: User }) {
  const groupedAgents = useMemo(() => groupByDateTitle(agents), [agents]);

  return (
    <div className="flex flex-col w-full h-full border-r border-border/50 dark:border-border/30 -z-50">
      <div className="px-4 py-1 border-b border-border/50 dark:border-border/30 flex items-center gap-2 mb-2">
        <Link
          href="/agents"
          className="md:ml-2 md:text-2xl py-2 text-lg font-bold items-center flex gap-3"
        >
          <Image src={logo} width={18.5} height={17.5} alt="Aleria" />
          <TextLogo className="dark:fill-white" height={18} />
        </Link>
      </div>
      <form className="px-4" action={createNewAgent}>
        <button
          type="submit"
          className="mb-2 mt-3 flex justify-between group gap-1 font-semibold items-center"
        >
          Create agent
          <ChevronRight
            size={20}
            className="group-hover:translate-x-1 transition-transform"
          />
        </button>
      </form>
      <ScrollArea className="flex flex-col px-2">
        {Object.entries(groupedAgents).map(([date, agents]) => {
          return (
            <>
              <h4 key={date} className="pt-6 pb-2 px-2 text-xs text-gray-400">
                {date}
              </h4>
              {agents.map((agent: Agent, i) => (
                <AgentLink href={`/agents/${agent.id}`} key={agent.id + i}>
                  {agent.name}
                  {user.id !== agent.user && (
                    <Badge className="ml-1 font-normal" variant="outline">
                      shared
                    </Badge>
                  )}
                </AgentLink>
              ))}
            </>
          );
        })}
      </ScrollArea>
      <div className="text-center p-2 mt-auto">
        <Connecting />

        <UserMenu email={user.email} />
      </div>
    </div>
  );
}
