import bg from "@/public/aleria.png";
import Sidebar from "@/components/Sidebar";

export default function Chat() {
  return (
    <div className="grid grid-cols-[20%_80%]">
      <Sidebar />
      <div
        className="h-full w-full flex flex-col justify-between bg-no-repeat bg-center transition-all dark:saturate-200"
        style={{
          backgroundImage: `url(${bg.src})`,
          backgroundSize: 300,
        }}
      />
    </div>
  );
}
