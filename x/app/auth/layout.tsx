import { PropsWithChildren } from "react";

import TextLogo from "@/app/text-logo";
import { auth } from "@/auth";
import logo from "@/public/aleria.svg";
import bg from "@/public/bg.svg";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function AuthLayout({ children }: PropsWithChildren) {
  const { session, user } = await auth();

  if (session && user.roles.includes("whitelisted")) {
    redirect("/");
  }

  return (
    <main
      className="bg-background text-foreground dark flex min-h-screen flex-col justify-between py-4 text-center"
      style={{
        backgroundImage: `url(${bg.src})`,
        backgroundPosition: "bottom",
        backgroundRepeat: "no-repeat",
        backgroundSize: "70%",
      }}
    >
      <header />
      {children}

      <p className="text-lg">curious ai, huh?</p>
    </main>
  );

  return (
    <div className="container relative flex h-screen w-full max-w-none grid-cols-2 flex-col items-center justify-around px-0 sm:grid sm:gap-10">
      <div className="bg-muted/50 relative hidden h-full flex-col p-10 sm:flex">
        <div className="absolute inset-0" />
        <div className="relative z-20 flex items-center text-lg font-medium">
          <Link
            href="/"
            className="flex items-center gap-3 py-2 text-lg font-bold md:ml-2 md:text-2xl"
          >
            <Image src={logo} width={22} height={24} alt="Aleria" />
            <TextLogo className="dark:fill-white" height={18} />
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
