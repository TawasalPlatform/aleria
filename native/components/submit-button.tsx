"use client";

import { Button, type ButtonProps } from "@/components/ui/button";
import { Loader2 } from "@/lib/icons";
import { useCallback, useState } from "react";

export function SubmitButton({
  children,
  ...props
}: ButtonProps & { action: () => Promise<unknown> | void }) {
  const { action, pending } = useActionStatus(props.action);

  return (
    <Button
      disabled={pending}
      aria-disabled={pending}
      onPress={action}
      {...props}
    >
      {pending ? (
        <Loader2 className="text-foreground animate-spin" />
      ) : (
        children
      )}
    </Button>
  );
}

function useActionStatus(action: () => Promise<unknown> | void) {
  const [pending, setPending] = useState(false);

  const wrappedAction = useCallback(async () => {
    setPending(true);
    await action();
    setPending(false);
  }, [action]);

  return {
    action: wrappedAction,
    pending,
  };
}
