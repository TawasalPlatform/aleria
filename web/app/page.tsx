import { Button } from "@/components/ui/button";
import aleria from "@/public/aleria-bg.svg";
import Image from "next/image";
import Link from "next/link";

export default async function Home() {
  return (
    <main>
      <Button className="absolute right-5 top-5 z-[10] ml-auto">
        <Link href={"/auth/sign-up"}>Join waitlist</Link>
      </Button>
      <Image
        src={aleria}
        alt="background"
        quality={100}
        fill={true}
        className="min-w-screen max-w-screen max-h-screen min-h-screen"
        style={{ objectFit: "contain" }}
      />
    </main>
  );
}
