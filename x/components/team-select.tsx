import { ExtendedTeam } from "@aleria/db";

import { setTeam } from "@/app/(main)/teams/actions";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { useState } from "react";

export function TeamSelect({
  team,
  teams,
}: {
  teams: ExtendedTeam[];
  team: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open}>
      <PopoverTrigger
        className="flex items-center gap-1"
        onClick={() => setOpen(!open)}
      >
        {team
          .split("-")
          .map((t) => t)
          .join(" / ")}
      </PopoverTrigger>
      <PopoverContent
        onInteractOutside={() => setOpen(false)}
        alignOffset={-12}
        align="start"
        asChild
      >
        <div className="w-max rounded-sm px-1 py-1">
          {teams.map(({ id }) => (
            <button
              className={cn(
                "hover:bg-muted/50 w-full rounded-sm px-2 py-0.5 text-left text-sm font-semibold",
                id === team && "text-primary",
              )}
              onClick={async () => {
                await setTeam(id);
                setOpen(false);
              }}
              key={id}
            >
              {id
                .split("-")
                .map((t) => t)
                .join(" / ")}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
