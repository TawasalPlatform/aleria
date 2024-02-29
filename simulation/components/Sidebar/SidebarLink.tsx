"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function SidebarLink({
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
      asChild
      size="lg"
      className={cn(
        "justify-start rounded-sm py-3 px-4 mb-2",
        isActive && "bg-secondary",
      )}
    >
      <Link href={href}>{children}</Link>
    </Button>
  );
}
