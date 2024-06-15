import { cn } from "@/lib/utils";
import { PropsWithChildren } from "react";

type Props = PropsWithChildren & {
  canDrop?: boolean;
};

export function Dropzone({ children, canDrop }: Props) {
  const className = cn(
    "border-border/50 flex rounded-xl border border-dashed py-6",
    canDrop && "border-primary animate-pulse border-solid",
  );

  return (
    <div className={className}>
      <h1 className="m-auto text-center text-xl font-semibold">{children}</h1>
    </div>
  );
}
