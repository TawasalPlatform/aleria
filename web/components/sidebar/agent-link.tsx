"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function AgentLink({
  href,
  children,
  className,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isActive = pathname.includes(href);

  return (
    <Button
      variant="ghost"
      className={cn(
        "justify-between rounded-sm py-1 px-2 mb-2 w-full dark:hover:bg-muted",
        isActive && "bg-secondary dark:bg-muted/50 dark:hover:bg-muted/50",
        className,
      )}
      asChild
    >
      <Link href={href}>{children}</Link>
    </Button>
  );
}
