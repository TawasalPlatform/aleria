"use client";

import { ReactNode, useEffect } from "react";
import { createPortal } from "react-dom";
import { Sidebar as SidebarIcon } from "lucide-react";
import { useSidebar } from "./Collapsable";
import { cn } from "@/lib/utils";

export const SidebarHeader = ({
  children,
  className,
}: {
  className?: string;
  children?: ReactNode;
}) => {
  const sidebar = useSidebar();
  return (
    <div
      className={cn(
        "sticky z-10 top-0 backdrop-blur-md flex pt-safe",
        className,
      )}
    >
      <div className="p-4 h-full md:hidden" onClick={() => sidebar.toggle()}>
        <SidebarIcon />
      </div>
      <div className="w-full">{children}</div>
    </div>
  );
};
