import {
  DropdownMenu,
  DropdownMenuContent, DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { User } from "lucide-react";
import React from "react";
import { getAgentList } from "@/app/actions";
import { ScrollArea } from "@/components/ui/scroll-area";
import Link from "next/link";

export async function AgentsDropdown() {
  const links = await getAgentList();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild className="w-[60px]">
        <Button variant="outline">
          <User size={18} className="mr-1" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <ScrollArea className="h-[200px]">
          {links.map(({ name, id }) => (
            <DropdownMenuItem key={id}>
              <Link href={`/chat/${id}`}>
                {name}
              </Link>
            </DropdownMenuItem>
          ))}
        </ScrollArea>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}