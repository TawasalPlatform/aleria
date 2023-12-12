import Image from "next/image";

import bg from "@/public/aleria.png";

export default function Chat() {
  return (
    <div
      className="h-full w-full flex flex-col justify-between bg-no-repeat bg-center transition-all dark:saturate-200"
      style={{
        backgroundImage: `url(${bg.src})`,
        backgroundSize: 300,
      }}
    />
  );
}
