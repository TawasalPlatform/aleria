"use client";

import TextLogo from "@/app/text-logo";
import { SubmitButton } from "@/components/submit-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import logo from "@/public/aleria.svg";
import { Eye, EyeOff } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { MouseEvent, useState } from "react";
import { useFormState } from "react-dom";

export function AuthForm({
  title,
  actionTitle,
  secondaryAction,
  secondaryLink,
  authAction,
}: {
  authAction: (
    previousState: { status: string; message: string },
    formData: FormData,
  ) => Promise<{ status: string; message: string } | undefined>;
  title: string;
  actionTitle: string;
  secondaryAction: string;
  secondaryLink: string;
}) {
  const [formState, auth] = useFormState(authAction as any, {
    status: "",
    message: "",
  });
  const [passwordVisible, setVisible] = useState<boolean>(false);

  const handleShowPassword = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setVisible(!passwordVisible);
  };

  return (
    <>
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
              {title}
            </h1>
            <form action={auth}>
              <div className="grid gap-3">
                <div className="grid gap-2">
                  <Label className="sr-only" htmlFor="email">
                    Email
                  </Label>
                  <Input
                    name="email"
                    id="email"
                    placeholder="name@example.com"
                    type="email"
                    autoCapitalize="none"
                    autoComplete="email"
                    autoCorrect="off"
                  />
                  <>
                    <Label className="sr-only" htmlFor="password">
                      Password
                    </Label>
                    <div className="relative flex items-center">
                      <Input
                        name="password"
                        id="password"
                        placeholder="password"
                        type={passwordVisible ? "text" : "password"}
                        autoCapitalize="none"
                        autoCorrect="off"
                      />
                      <button
                        type="button"
                        className="absolute right-3"
                        onClick={(e) => handleShowPassword(e)}
                      >
                        {passwordVisible ? (
                          <EyeOff size={20} />
                        ) : (
                          <Eye size={20} />
                        )}
                      </button>
                    </div>
                  </>
                </div>
                <SubmitButton>{actionTitle}</SubmitButton>
                {formState?.status === "error" && (
                  <p className="text-destructive mx-auto text-center">
                    {formState?.message}
                  </p>
                )}
                {formState?.status === "success" && (
                  <p className="text-primary mx-auto text-center">
                    {formState?.message}
                  </p>
                )}
              </div>
            </form>
            <Button variant="link" asChild>
              <Link href={`/auth/${secondaryLink}`}>{secondaryAction}</Link>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
