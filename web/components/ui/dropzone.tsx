import { cn } from "@/lib/utils";
import { PropsWithChildren } from "react";

type Props = PropsWithChildren & {
  canDrop?: boolean;
  className?: string;
};

export function Dropzone({ children, canDrop, className }: Props) {
  return (
    <div
      className={cn(
        "border-border/50 flex min-h-20 overflow-y-auto rounded-xl",
        canDrop &&
          "border-primary ring-offset-10 ring-primary animate-pulse border-solid ring-1",
        className,
      )}
    >
      {children}
    </div>
  );
}
