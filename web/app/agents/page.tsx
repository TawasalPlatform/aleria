import bg from "@/public/aleria.svg";
import Image from "next/image";

import { ResizablePanel } from "@/components/ui/resizable";

export default function Agents() {
  return (
    <ResizablePanel
      defaultSize={65}
      minSize={40}
      className="pwa:h-screen h-dvh sm:h-full sm:overflow-scroll hidden md:flex"
    >
      <Image
        src={bg}
        className="bg-no-repeat bg-centerF mx-auto opacity-75 saturate-150"
        width={150}
        height={150}
        alt="bg"
      />
    </ResizablePanel>
  );
}
