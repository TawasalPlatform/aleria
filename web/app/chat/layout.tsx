import { Toaster } from "sonner";
import Sidebar from "@/components/Sidebar";
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@/components/ui/resizable";

export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ResizablePanelGroup
      direction="horizontal"
      className="grid grid-cols-[20%_0%_80%]"
    >
      <ResizablePanel defaultSize={20} minSize={16}>
        <Sidebar />
      </ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel defaultSize={80} minSize={70}>
        <div className="px-4 py-2 bg-destructive text-destructive-foreground text-sm font-semibold">
          Technical works 31 January. Model will be unstable.
        </div>
        {children}
        <Toaster />
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}
