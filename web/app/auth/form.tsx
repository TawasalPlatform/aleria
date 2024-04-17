"use client";

import SubmitButton from "@/components/submit-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ChevronRight, Eye, EyeOff } from "lucide-react";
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
    previousState: string | undefined,
    formData: FormData,
  ) => Promise<string | undefined>;
  title: string;
  actionTitle: string;
  secondaryAction: string;
  secondaryLink: string;
}) {
  const [errorMessage, auth] = useFormState(authAction, undefined);
  const [passwordVisible, setVisible] = useState<boolean>(false);

  const handleShowPassword = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setVisible(!passwordVisible);
  };

  return (
    <>
      <div className="md:hidden">
        {/* <ImageChunk
          src="/examples/authentication-light.png"
          width={1280}
          height={843}
          alt="Authentication"
          className="block dark:hidden"
        />
        <ImageChunk
          src="/examples/authentication-dark.png"
          width={1280}
          height={843}
          alt="Authentication"
          className="hidden dark:block"
        /> */}
      </div>
      <div className="container relative h-screen items-center grid grid-cols-2 max-w-none px-0 sm:flex sm:flex-col sm:gap-10  sm:justify-around">
        <div className="relative h-full flex-col bg-muted p-10 text-white flex dark:border-r sm:hidden">
          <div className="absolute inset-0 bg-zinc-900" />
          <div className="relative z-20 flex items-center text-lg font-medium">
            {/* <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="mr-2 h-6 w-6"
            >
              <path d="M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3" />
            </svg> */}
            aleria
          </div>
          <div className="relative z-20 mt-auto">
            <blockquote className="space-y-2">
              <p className="text-lg flex align-middle items-center">
                <ChevronRight size={20} className="mr-1" /> curios ai, huh?
              </p>
            </blockquote>
          </div>
        </div>
        <div className="p-8">
          <div className="mx-auto flex w-full flex-col justify-center space-y-6 max-w-[350px]">
            <div className="flex flex-col space-y-2 text-center">
              <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
            </div>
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
                </div>
                <SubmitButton>{actionTitle}</SubmitButton>
                {errorMessage && (
                  <p className="text-destructive mx-auto">{errorMessage}</p>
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
