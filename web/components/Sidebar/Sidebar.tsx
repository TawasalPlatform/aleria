import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { ScrollArea } from "../ui/scroll-area";

import { SidebarLink } from "@/components/Sidebar/SidebarLink";
import { ModeToggle } from "../mode-toggle";
import { getAgentList } from "@/app/actions";
import { Badge } from "@/components/ui/badge";
import { SignOutButton } from "@/components/Sidebar/SignOutButton";

async function Sidebar() {
  const links = await getAgentList();

  return (
    <div className="w-full sticky top-0 h-screen flex flex-col border-r py-4 px-4 pt-12">
      <div className="bg-slate-900 absolute top-0 left-0 right-0 -w-full text-white p-2 mb-4 text-sm">
        monitoring:{" "}
        <a href="/search_pipeline.html" className="text-blue-500">
          evals
        </a>{" "}
        /&nbsp;
        <a href="/keywords.html" className="text-blue-500">
          vectors
        </a>
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-center mb-4">
          <Link
            href="/"
            className="text-xl font-bold items-center align-middle"
          >
            Aleria AI{" "}
            <Badge variant="outline" className="text-xs">
              v0.5
            </Badge>
          </Link>
          <SignOutButton />
          <ModeToggle />
        </div>
        <Link
          href="/create"
          className="rounded-sm py-3 px-4 mb-4 flex justify-between border group"
        >
          Create Agent
          <ChevronRight className="group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
      <ScrollArea>
        <div className="flex flex-col">
          {links.map(({ name, id }) => (
            <SidebarLink href={`/chat/${id}`} key={id}>
              {name}
            </SidebarLink>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}

export default Sidebar;
