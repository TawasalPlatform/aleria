"use client";

import { Button } from "@/components/ui/button";
import { Loader } from "lucide-react";
import { useFormStatus } from "react-dom";

export function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button disabled={pending} type="submit" aria-disabled={pending}>
      {pending ? <Loader className="animate-spin" /> : "Save"}
    </Button>
  );
}
