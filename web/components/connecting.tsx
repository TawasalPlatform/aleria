"use client";

import { Badge } from "@/components/ui/badge";
import { useSocket } from "@/lib/socket/client";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTranslations } from "@/i18n/provider";
import { cn } from "@/lib/utils";
import { Check, Loader2 } from "lucide-react";
import { useState } from "react";

export function Connecting() {
  const window = useWindow();
  const localStorage = useLocalStorage();

  const { isConnected } = useSocket();

  const [ip, setIp] = useState(
    localStorage?.getItem("baseIp") || window?.location.hostname,
  );

  const className = cn(
    "text-xs bg-transparent flex items-center justify-center",
    !isConnected && "bg-muted/50 text-muted-foreground animate-pulse",
  );

  const t = useTranslations();

  if (!isConnected)
    return (
      <Popover>
        <PopoverTrigger>
          <Badge className={className}>
            <Loader2
              size={16}
              strokeWidth={2}
              className="sensitive-icon animate-spin"
            />
            <span className="hidden md:block ltr:ml-1 rtl:mr-1">
              {t.menu.connecting}
            </span>
          </Badge>
        </PopoverTrigger>
        <PopoverContent className="flex items-center gap-2">
          <Input
            onChange={(e) => {
              setIp(e.target.value);
            }}
            value={ip}
            placeholder="insert WebSocket ip address here"
          />
          <Button
            onClick={() => {
              if (ip && localStorage) {
                localStorage.setItem("baseIp", ip);
                location.reload();
              }
            }}
            size="icon"
            className="shrink-0"
          >
            <Check />
          </Button>
        </PopoverContent>
      </Popover>
    );
}

const useWindow = () => {
  if (typeof window === "undefined") {
    return undefined;
  }
  return window;
};

export const useLocalStorage = () => {
  if (typeof localStorage === "undefined") {
    return undefined;
  }
  return localStorage;
};
