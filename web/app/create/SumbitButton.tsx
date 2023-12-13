"use client";

import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { useFormStatus } from "react-dom";

export function SubmitButton({ isFilesLoading }: { isFilesLoading: boolean }) {
  const { pending } = useFormStatus();

  return (
    <Button
      disabled={pending || isFilesLoading}
      type="submit"
      aria-disabled={pending || isFilesLoading}
    >
      {pending ? <Loader2 className="animate-spin" /> : "Save"}
    </Button>
  );
}
