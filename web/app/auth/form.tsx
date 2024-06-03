"use client";

import TextLogo from "@/app/text-logo";
import SubmitButton from "@/components/submit-button";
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
  passwordProtected,
}: {
  authAction: (
    previousState: { status: string; message: string },
    formData: FormData,
  ) => Promise<{ status: string; message: string } | undefined>;
  title: string;
  actionTitle: string;
  passwordProtected: boolean;
  secondaryAction?: string;
  secondaryLink?: string;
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
                  {passwordProtected && (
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
                  )}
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
            {secondaryAction && (
              <Button variant="link" asChild>
                <Link href={`/auth/${secondaryLink}`}>{secondaryAction}</Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
