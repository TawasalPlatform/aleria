import { kv } from "@vercel/kv";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Button } from "../ui/button";
import { ScrollArea } from "../ui/scroll-area";

async function Sidebar() {
  const links = await kv.lrange<{ name: string; id: string }>("agents", 0, 100);

  return (
    <div className="w-full sticky top-0 h-screen flex flex-col border-r py-6 px-4">
      <Link
        href="/create"
        className="rounded-sm py-3 px-4 mb-6 flex justify-between border group"
      >
        Create
        <ChevronRight className="group-hover:translate-x-1 transition-transform" />
      </Link>
      <ScrollArea>
        <div className="flex flex-col">
          {links.map(({ name, id }) => (
            <Button
              variant="secondary"
              asChild
              size="lg"
              className="justify-start rounded-sm py-3 px-4 mb-2 bg-card"
              key={id}
            >
              <Link href={`/chat/${id}`}>{name}</Link>
            </Button>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}

export default Sidebar;
