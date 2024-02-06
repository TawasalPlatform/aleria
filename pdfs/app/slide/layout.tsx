import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";
import Sidebar from "@/components/Sidebar/Sidebar";
import { Toaster } from "@/components/ui/toaster";

export default function SliderLayout({ children }: {
  children: React.ReactNode;
}) {
  return (
    <ResizablePanelGroup
      direction="horizontal"
      className="grid grid-cols-[20%_0%_80%]"
    >
      <ResizableHandle />
      <ResizablePanel defaultSize={80} minSize={70}>
        <div className="px-4 py-2 bg-destructive text-destructive-foreground text-sm font-semibold">
          Technical works 2 February. Model is unstable.
        </div>
        {children}
        <Toaster />
      </ResizablePanel>
      <ResizablePanel defaultSize={20} minSize={16}>
        <Sidebar />
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}