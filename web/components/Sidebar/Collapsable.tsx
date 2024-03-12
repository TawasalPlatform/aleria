"use client";
import React, { useState } from "react";

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { Toaster } from "@/components/ui/toaster";
import { cn } from "@/lib/utils";
import Link from "next/link";
import Image from "next/image";
import { SidebarIcon } from "lucide-react";
import logo from "@/app/logo@3x.png";

const SidebarContext = React.createContext({
  id: "abc",
  collapsed: true,
  toggle: (value?: boolean) => {},
});

export const Collapsable = ({
  sidebar,
  children,
}: {
  sidebar: React.ReactNode;
  children: React.ReactNode;
}) => {
  const [collapsed, setCollapsed] = useState(true);
  const toggle = (newValue?: boolean) => {
    setCollapsed((oldValue) => newValue ?? !oldValue);
  };
  return (
    <SidebarContext.Provider
      value={{
        id: "bca",
        collapsed,
        toggle,
      }}
    >
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel
          className={cn(
            "h-dvh absolute md:static z-50 md:z-0 bg-card top-0 bottom-0 right-0 left-0",
            collapsed ? "hidden md:flex" : "flex",
          )}
          defaultSize={20}
          minSize={16}
        >
          <div className="pt-safe flex flex-col h-full w-full">
            <div className="mb-2">
              <div className="p-4 md:hidden" onClick={() => toggle()}>
                <SidebarIcon />
              </div>
              <div className="md:ml-2 px-4 py-5 flex-none border-b">
                <Link
                  href="/"
                  className="text-2xl pl-2 font-bold flex items-center align-middle"
                >
                  Aleria AI
                </Link>
              </div>
            </div>

            <div className="grow flex pb-safe">{sidebar}</div>
          </div>
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize={80} minSize={70}>
          <div className="pwa:h-screen h-dvh sm:h-full sm:overflow-scroll">{children}</div>
          <Toaster />
        </ResizablePanel>
      </ResizablePanelGroup>
    </SidebarContext.Provider>
  );
};

export const useSidebar = () => {
  return React.useContext(SidebarContext);
};
