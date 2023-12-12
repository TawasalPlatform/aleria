import { kv } from "@vercel/kv";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { ScrollArea } from "../ui/scroll-area";

import { SidebarLink } from "@/components/Sidebar/SidebarLink";
import { ModeToggle } from "../mode-toggle";

async function Sidebar() {
  const links = await kv.lrange<{ name: string; id: string }>("agents", 0, 100);

  return (
    <div className="w-full sticky top-0 h-screen flex flex-col border-r py-6 px-4">
      <div className="flex flex-col gap-2">
        <ModeToggle />
        <Link
          href="/create"
          className="rounded-sm py-3 px-4 mb-6 flex justify-between border group"
        >
          Create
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
