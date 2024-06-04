import TextLogo from "@/app/text-logo";
import logo from "@/public/aleria.svg";
import Image from "next/image";
import Link from "next/link";

export default function Waitlist() {
  return (
    <>
      <div className="container relative h-screen w-full items-center grid grid-cols-2 max-w-none px-0 sm:flex sm:flex-col sm:gap-10  sm:justify-around">
        <div className="relative h-full flex-col bg-muted p-10 text-white flex dark:border-r sm:hidden">
          <div className="absolute inset-0 bg-zinc-900" />
          <div className="relative z-20 flex items-center text-lg font-medium">
            <Link
              href="/"
              className="md:ml-2 md:text-2xl py-2 text-lg font-bold items-center flex gap-3"
            >
              <Image src={logo} width={22} height={24} alt="Aleria" />
              <TextLogo className="fill-white" height={18} />
            </Link>
          </div>
          <div className="relative z-20 mt-auto">
            <blockquote className="space-y-2">
              <p className="text-lg flex align-middle items-center">
                curious ai, huh?
              </p>
            </blockquote>
          </div>
        </div>
        <div className="w-full lg:p-8">
          <div className="mx-auto flex w-full flex-col justify-center space-y-6 max-w-[350px]">
            <Link
              href="/"
              className="md:hidden py-2 text-lg font-bold text-center items-center place-self-center flex gap-3"
            >
              <Image src={logo} width={22} height={24} alt="Aleria" />
              <TextLogo className="dark:fill-white" height={18} />
            </Link>

            <h1 className="hidden md:block text-2xl text-center font-semibold tracking-tight">
              Aleria early access waitlist
            </h1>
            <p className="text-center">
              For now you have been added to the waitlist. We will let you know
              about your access via email.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
