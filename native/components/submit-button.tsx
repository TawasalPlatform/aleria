"use client";

import { Button, type ButtonProps } from "@/components/ui/button";
import { Loader2 } from "@/lib/icons";
import { useCallback, useState } from "react";

export function SubmitButton({
  children,
  ...props
}: ButtonProps & { formAction: () => Promise<unknown> }) {
  const { action, pending } = useFormStatus(props.formAction);

  return (
    <Button
      disabled={pending}
      aria-disabled={pending}
      onPress={action}
      {...props}
    >
      {pending ? <Loader2 className="animate-spin" /> : children}
    </Button>
  );
}

function useFormStatus(formAction: () => Promise<unknown>) {
  const [pending, setPending] = useState(false);

  const action = useCallback(async () => {
    setPending(true);
    await formAction();
    setPending(false);
  }, [formAction]);

  return {
    action,
    pending,
  };
}
