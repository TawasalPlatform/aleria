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
    <div className={cn("animate-fadeIn m-auto", className)}>
      {preview || (
        <Image
          src={bg}
          className="mx-auto mb-8 select-none bg-center bg-no-repeat"
          width={200}
          height={200}
          alt="aleria"
        />
      )}

      {children}
    </div>
  );
}
