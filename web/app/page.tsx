import bg from "@/public/aleria.png";
import Sidebar from "@/components/Sidebar";
import { SidebarLayout } from "@/components/Sidebar/SidebarLayout";
import { SidebarHeader } from "@/components/Sidebar/SidebarHeader";

export default function Home() {
  return (
    <SidebarLayout>
      <SidebarHeader />
      <div
        className="h-full w-full flex flex-col justify-between bg-no-repeat bg-center transition-all dark:saturate-200"
        style={{
          backgroundImage: `url(${bg.src})`,
          backgroundSize: 300,
        }}
      />
    </SidebarLayout>
  );
}
