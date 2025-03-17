"use client";

import { deletePeople, User } from "@/app/onboarding/people/actions";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import lz from "lz-string";
import { useSearchParams } from "next/navigation";

export function DeleteButton({ index }: { index: number }) {
  const searchParams = useSearchParams();
  const c = searchParams.get("c");

  const d = c ? lz.decompressFromEncodedURIComponent(c) : "[]";

  const parsed = JSON.parse(d) as User[];

  const people = parsed;

  return (
    <Button
      onClick={async () => await deletePeople(index, people)}
      size="icon"
      variant="ghost"
      type="button"
    >
      <X size={16} />
    </Button>
  );
}
