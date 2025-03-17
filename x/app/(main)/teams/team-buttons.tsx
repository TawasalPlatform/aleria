"use client";
import { Button } from "@/components/ui/button";
import { UserPlus2Icon, X } from "lucide-react";

export default function TeamButtons() {
  return (
    <div className="invisible flex group-hover:visible">
      <Button
        size="icon"
        className="h-7 w-7 hover:bg-transparent hover:text-blue-500"
        variant="ghost"
      >
        <UserPlus2Icon size={14} />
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
