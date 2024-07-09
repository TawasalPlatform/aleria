import { cn } from "@/lib/utils";
import { PropsWithChildren } from "react";

type Props = PropsWithChildren & {
  canDrop?: boolean;
};

export function Dropzone({ children, canDrop }: Props) {
  return (
    <div
      className={cn(
        "border-border/50 flex max-h-28 min-h-20 overflow-y-auto rounded-xl",
        canDrop &&
          "border-primary ring-offset-10 ring-primary animate-pulse border-solid ring-1",
      )}
    >
      {children}
    </div>
  );
}
