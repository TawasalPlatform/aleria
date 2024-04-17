import bg from "@/public/aleria.svg";
import Image from "next/image";

export default async function Agents() {
  return (
    <div className="pwa:h-screen w-full h-dvh sm:h-full sm:overflow-scroll hidden md:flex">
      <Image
        src={bg}
        className="bg-no-repeat bg-center mx-auto opacity-75 saturate-150"
        width={150}
        height={150}
        alt="bg"
      />
    </div>
  );
}
