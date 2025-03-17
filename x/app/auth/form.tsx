"use client";

import { SecretInput } from "@/components/secret-input";
import { SubmitButton } from "@/components/submit-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useActionState } from "react";

export function AuthForm({
  title,
  actionTitle,
  secondaryAction,
  secondaryLink,
  authAction,
}: {
  authAction: (
    previousState: {
      status: string;
      message: string;
    },
    formData: FormData,
  ) => Promise<unknown>;
  title: string;
  actionTitle: string;
  secondaryAction: string;
  secondaryLink: string;
}) {
  const [formState, auth] = useActionState(authAction as any, {
    status: "",
    message: "",
  });
  // const [getGoogleAuthURL] = useServerAction(getGoogleAuthLink); // fixme
  // const [getMSAuthURL] = useServerAction(createMSAuthURL); // fixme

  return (
    <div className="w-full lg:p-8">
      <div className="mx-auto flex w-full max-w-[350px] flex-col justify-center space-y-3">
        <h1 className="text-center text-2xl font-semibold tracking-tight md:block">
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
                required
              />
              <>
                <Label className="sr-only" htmlFor="password">
                  Password
                </Label>
                <SecretInput
                  name="password"
                  id="password"
                  placeholder="password"
                  autoCapitalize="none"
                  autoCorrect="off"
                  required
                />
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
        {formState.status !== "" && (
          <Button variant="link" asChild>
            <Link href={`/auth/forgot`}>forgot password?</Link>
          </Button>
        )}
        {/* <Button
          variant="link"
          onClick={async () =>
            window.open(await getGoogleAuthURL(feedURL), "_self")
          }
        >
          <GoogleIcon />
        </Button>
        <Button
          variant="link"
          onClick={async () =>
            window.open(await getMSAuthURL(feedURL), "_self")
          }
        >
          <MicrosoftIcon />
        </Button> */}
      </div>
    </div>
  );
}
