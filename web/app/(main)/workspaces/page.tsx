import bg from "@/public/aleria.svg";
import Image from "next/image";

export default async function Workspaces() {
  return (
    <div className="pwa:h-screen hidden min-h-screen w-full sm:h-full sm:overflow-scroll md:flex">
      <Image
        src={bg}
        className="mx-auto select-none bg-center bg-no-repeat"
        width={150}
        height={150}
        alt="bg"
      />
    </div>
  );
}
