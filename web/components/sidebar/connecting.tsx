"use client";

import { Badge } from "@/components/ui/badge";
import { useSocket } from "@/lib/chat/socket";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";
import { Check, Loader2 } from "lucide-react";

function packageVersion() {
  return `${process.env.NEXT_PUBLIC_VERSION}`;
}

export function Connecting() {
  const [showConnectedStatus, setShowConnectedStatus] = useState(true);
  const { isConnected } = useSocket();

  useEffect(() => {
    if (isConnected) {
      const timer = setTimeout(() => {
        setShowConnectedStatus(false);
      }, 1500);

      return () => clearTimeout(timer);
    }
  }, [isConnected]);

  if (showConnectedStatus) {
    const className = cn(
      "text-xs mb-3",
      !isConnected && "bg-muted/50 text-muted-foreground animate-pulse",
    );

    return (
      <Badge className={className}>
        {isConnected ? (
          <>
            <Check size={16} strokeWidth={2} className="mr-1" />
            <span>Connected</span>
          </>
        ) : (
          <>
            <Loader2
              size={16}
              strokeWidth={2}
              className="mr-0 animate-spin md:mr-1"
            />
            <span>Connecting...</span>
          </>
        )}
      </Badge>
    );
  }

  return <Badge className="mb-3 text-xs">aleria v{packageVersion()}</Badge>;
}
