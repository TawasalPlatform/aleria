"use client";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { Edit2, LinkIcon, X } from "lucide-react";

export default function UserButtons({ token }: { token: string | null }) {
  return (
    <div className="invisible flex group-hover:visible">
      <Button
        size="icon"
        className="hover:text-primary h-7 w-7 hover:bg-transparent"
        variant="ghost"
        onClick={() => {
          const port = window.location.port ? `:${window.location.port}` : "";
          const joinLink = `${window.location.protocol}//${window.location.hostname}${port}/onboarding/invite/${token}`;
          copyToClipboard(joinLink);
        }}
      >
        <LinkIcon size={14} />
      </Button>
      <Button
        size="icon"
        className="hover:text-primary h-7 w-7 hover:bg-transparent"
        variant="ghost"
      >
        <Edit2 size={14} />
      </Button>
      <Button
        size="icon"
        className="h-7 w-7 hover:bg-transparent hover:text-red-500"
        variant="ghost"
      >
        <X size={14} />
      </Button>
    </div>
  );
}
