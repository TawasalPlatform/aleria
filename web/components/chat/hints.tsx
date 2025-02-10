import { cn } from "@/lib/utils";
import oneihc from "@/public/1ihc.svg";
import aleria from "@/public/aleria.svg";
import { UserWithRoles } from "@aleria/db";
import { StaticImport } from "next/dist/shared/lib/get-img-props";
import Image from "next/image";
import { PropsWithChildren, ReactNode } from "react";

export const logos = {
  aleria,
  "1ihc": oneihc,
} as const;

export type LogoName = keyof typeof logos;

export function getLogo(user: UserWithRoles) {
  const logoName = user.roles.find((role) =>
    Object.keys(logos).includes(role),
  ) as LogoName;

  return logos[logoName] || aleria;
}

type Props = PropsWithChildren & {
  preview?: ReactNode;
  className?: string;
  logo?: string | StaticImport | null;
};

export function Hints({ children, className, logo = aleria }: Props) {
  return (
    <div className={cn("animate-fadeIn m-auto flex flex-col", className)}>
      {logo && !children && (
        <Image
          src={logo}
          className="mx-auto h-44 w-44 shrink-0 grow basis-72 select-none bg-center bg-no-repeat"
          alt="aleria"
        />
      )}

      {children}
    </div>
  );
}
