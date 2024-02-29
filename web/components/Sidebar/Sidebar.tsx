"use server";
import React from "react";
import Link from "next/link";
import { ScrollArea } from "../ui/scroll-area";

import { SidebarLink } from "@/components/Sidebar/SidebarLink";
import { getAgentsList } from "@/app/actions";
import { Badge } from "@/components/ui/badge";
import { SidebarDropdown } from "@/components/Sidebar/SidebarDropdown";
import { cn } from "@/lib/utils";
import { Agent } from "@/types/common";
import { CreateAgentBtn } from "@/components/Sidebar/CreateAgentBtn";

async function Sidebar(props: { className?: string }) {
  const { data: agents, email } = (await getAgentsList()) || {};

  const groupedAgents = agents?.reduce(
    (acc, agent) => {
      if (acc.length) {
        const lastGroup = acc[acc.length - 1];
        if (isAgent(lastGroup)) {
          if (
            new Date(lastGroup.agent.created_at ?? "").toDateString() ===
            new Date(agent.created_at ?? "").toDateString()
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
    <div className={cn("flex-1 flex flex-col", props.className)}>
      <div className="px-4">
        <CreateAgentBtn />
      </div>
      <div className="grow relative">
        <div className=" absolute top-0 bottom-0 right-0 left-0">
          <ScrollArea className="h-full">
            <div className="flex flex-col px-4">
              {groupedAgents?.map((group) =>
                isAgent(group) ? (
                  <SidebarLink
                    href={`/chat/${group.agent.id}`}
                    key={group.agent.id}
                  >
                    {group.agent.name}
                  </SidebarLink>
                ) : (
                  <div
                    key={group.title}
                    className="pt-6 pb-1 px-4 text-xs text-gray-400"
                  >
                    {group.title}
                  </div>
                ),
              )}
            </div>
          </ScrollArea>
        </div>
      </div>

      <div className="flex-none">
        <div className="text-center p-4">
          <Badge className="text-xs mb-3">
            action model with fluid ui v2.0
          </Badge>
          <SidebarDropdown email={email} />
        </div>
      </div>
    </div>
  );
}

export default Sidebar;
function createTitle(agent: Agent): string {
  return new Date(agent.created_at ?? "").toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    weekday: "short",
  });
}
