import { PropsWithChildren } from "react";

import TextLogo from "@/app/text-logo";
import logo from "@/public/aleria.svg";
import Image from "next/image";
import Link from "next/link";

export default function AuthLayout({ children }: PropsWithChildren) {
  return (
    <div className="container relative grid h-screen w-full max-w-none grid-cols-2 items-center px-0 sm:flex sm:flex-col sm:justify-around sm:gap-10">
      <div className="bg-muted relative flex h-full flex-col p-10 text-white sm:hidden dark:border-r">
        <div className="absolute inset-0 bg-zinc-900" />
        <div className="relative z-20 flex items-center text-lg font-medium">
          <Link
            href="/"
            className="flex items-center gap-3 py-2 text-lg font-bold md:ml-2 md:text-2xl"
          >
            <Image src={logo} width={22} height={24} alt="Aleria" />
            <TextLogo className="fill-white" height={18} />
          </Link>
        </div>
        <div className="relative z-20 mt-auto">
          <blockquote className="space-y-2">
            <p className="flex items-center align-middle text-lg">
              curious ai, huh?
            </p>
          </blockquote>
        </div>
      </div>
      {children}
    </div>
  );
}
