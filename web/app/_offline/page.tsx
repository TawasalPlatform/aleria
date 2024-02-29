import { SidebarHeader } from "@/components/Sidebar/SidebarHeader";
import { SidebarLayout } from "@/components/Sidebar/SidebarLayout";

export default function Offline() {
  return (
    <SidebarLayout>
      <SidebarHeader />
      <div className="p-4">Ooopsie, we are offline</div>
    </SidebarLayout>
  );
}
