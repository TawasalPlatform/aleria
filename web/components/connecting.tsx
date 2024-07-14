"use client";

import { Badge } from "@/components/ui/badge";
import { useSocket } from "@/lib/socket/client";

import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

export function Connecting() {
  const { isConnected } = useSocket();

  const className = cn(
    "text-xs bg-transparent",
    !isConnected && "bg-muted/50 text-muted-foreground animate-pulse",
  );

  if (!isConnected)
    return (
      <Badge className={className}>
        <Loader2 size={16} strokeWidth={2} className="animate-spin" />
        <span className="ml-1 hidden md:visible">Connecting...</span>
      </Badge>
    );
}
