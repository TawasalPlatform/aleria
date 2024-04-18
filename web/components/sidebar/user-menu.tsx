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

import { cn } from "@/lib/utils";
import Link from "next/link";

import { signOut } from "@/app/auth/actions";
import useServerAction from "@/lib/useServerAction";

export const UserMenu = ({ email }: { email: string | undefined }) => {
  const { setTheme } = useTheme();
  const [logout, isLoading] = useServerAction<void, void>(signOut);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild className="w-full border-border/50">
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
        <DropdownMenuItem onClick={async () => await logout()}>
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
