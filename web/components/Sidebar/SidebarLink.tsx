"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useSidebar } from "./Collapsable";

export function SidebarLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  const sidebar = useSidebar();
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
      onClick={() => sidebar.toggle()}
      asChild
    >
      <Link href={href}>{children}</Link>
    </Button>
  );
}
