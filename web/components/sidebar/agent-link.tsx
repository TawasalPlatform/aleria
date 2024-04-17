"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function AgentLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isActive = pathname.includes(href);

  return (
    <Button
      variant="ghost"
      size="lg"
      className={cn(
        "justify-start rounded-sm py-3 px-4 mb-2 w-full",
        isActive && "bg-secondary",
      )}
      asChild
    >
      <Link href={href}>{children}</Link>
    </Button>
  );
}
