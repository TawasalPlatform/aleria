import { Toaster } from "sonner";
import Sidebar from "@/components/Sidebar";

export default function CreateAgentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[20%_80%]">
      <Sidebar />
      {children}
      <Toaster />
    </div>
  );
}
