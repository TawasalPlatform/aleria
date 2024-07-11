import TextLogo from "@/app/text-logo";
import { Button } from "@/components/ui/button";

import logo from "@/public/aleria.svg";
import Image from "next/image";
import Link from "next/link";

export default function Waitlist() {
  return (
    <div className="w-full lg:p-8">
      <div className="mx-auto flex w-full max-w-[350px] flex-col justify-center space-y-6">
        <Link
          href="/"
          className="flex items-center gap-3 place-self-center py-2 text-center text-lg font-bold md:hidden"
        >
          <Image src={logo} width={22} height={24} alt="Aleria" />
          <TextLogo className="dark:fill-white" height={18} />
        </Link>

        <h1 className="hidden text-center text-2xl font-semibold tracking-tight md:block">
          We added you to waitlist
        </h1>
        <p className="text-center">
          We will send email when we ready to invite you
        </p>
        <Button variant="link" asChild>
          <Link href={`/auth/sign-in`}>Go back</Link>
        </Button>
      </div>
    </div>
  );
}
