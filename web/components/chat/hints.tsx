import { cn } from "@/lib/utils";
import bg from "@/public/aleria.svg";
import Image from "next/image";
import { PropsWithChildren, ReactNode } from "react";

type Props = PropsWithChildren & {
  preview?: ReactNode;
  className?: string;
};

export function Hints({ children, preview, className }: Props) {
  return (
    <div className={cn("animate-fadeIn m-auto flex flex-col", className)}>
      {preview || (
        <Image
          src={bg}
          className="mx-auto h-44 w-44 shrink-0 grow basis-72 select-none bg-center bg-no-repeat"
          alt="aleria"
        />
      )}

      {children}
    </div>
  );
}
