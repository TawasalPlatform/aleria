"use client";

import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PropsWithChildren } from "react";
import { Button } from "./ui/button";

type Props = PropsWithChildren & {
  href: string;
};

export function HeaderLink(props: Props) {
  const pathname = usePathname();

  return (
    <Button size="sm" variant="ghost" asChild>
      <Link
        className={cn(
          "flex items-center",
          pathname === props.href && "text-primary hover:text-primary",
        )}
        href={props.href}
      >
        {props.children}
      </Link>
    </Button>
  );
}
