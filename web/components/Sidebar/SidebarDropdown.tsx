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
import { LogOut, MailWarning, Moon, Settings, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import Link from "next/link";
import { signOut } from "@/app/auth/actions";
import { cn } from "@/lib/utils";

import useServerAction from "@/lib/useServerAction";

export const SidebarDropdown = ({ email }: { email: string | undefined }) => {
  const { setTheme } = useTheme();
  const [logout, isLoading] = useServerAction<void, string>(signOut);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild className="w-full">
        <Button variant="outline" disabled={isLoading}>
          {isLoading ? (
            <p className={cn(isLoading && "animate-pulse")}>Logging out...</p>
          ) : (
            <>
              <Settings size={18} className="mr-1" /> {email}
            </>
          )}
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
        <DropdownMenuItem onClick={async () => logout()}>
          <LogOut size={16} className="mr-1" /> Logout
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href={"mailto:support@aleria.cloud"}>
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
