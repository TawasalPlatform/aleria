"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MailWarning, Moon, Settings, Sun } from "lucide-react";
import { SignOutButton } from "@/components/Sidebar/SignOutButton";
import React from "react";
import { useTheme } from "next-themes";
import Link from "next/link";

export const SidebarDropdown = ({ email }: { email: string | undefined }) => {
  const { setTheme } = useTheme();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild className="w-full">
        <Button variant="outline">
          <Settings size={18} className="mr-1" /> {email}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <>
              <Sun size={16} className="block dark:hidden mr-1" />
              <Moon size={16} className="hidden dark:block mr-1" />
              Toggle theme
            </>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem onClick={() => setTheme("light")}>
              Light
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme("dark")}>
              Dark
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme("system")}>
              System
            </DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuItem>
          <SignOutButton />
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Link href={'mailto:support@aleria.cloud'}>
            <div className="flex items-center">
              <MailWarning size={16} className="mr-1" />
              Write to support
            </div>
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
