"use client";

import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { PropsWithChildren } from "react";
import { useFormStatus } from "react-dom";

export function SubmitButton({ children }: PropsWithChildren) {
  const { pending } = useFormStatus();

  return (
    <Button disabled={pending} type="submit" aria-disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : children}
    </Button>
  );
}
