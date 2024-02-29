import { Header } from "@radix-ui/react-accordion";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "../ui/resizable";
import { Toaster } from "../ui/toaster";
import Sidebar from "./Sidebar";
import { Collapsable } from "./Collapsable";
import { Suspense } from "react";

export const SidebarLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="pwa:h-screen h-dvh">
      <Collapsable sidebar={<Sidebar />}>
        <Suspense fallback={<></>}>{children}</Suspense>
      </Collapsable>
    </div>
  );
};
