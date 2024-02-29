import bg from "@/public/aleria.png";
import Sidebar from "@/components/Sidebar/Sidebar";
import { AiInput } from "@/components/AiInput";

export default function MainPage() {
  return (
    <div className="grid grid-cols-[20%_80%]">
      <Sidebar />
      <AiInput />
      {/*<div*/}
      {/*  className="h-full w-full flex flex-col justify-between bg-no-repeat bg-center transition-all dark:saturate-200"*/}
      {/*  style={{*/}
      {/*    backgroundImage: `url(${bg.src})`,*/}
      {/*    backgroundSize: 300,*/}
      {/*  }}*/}
      {/*/>*/}
    </div>
  );
}
