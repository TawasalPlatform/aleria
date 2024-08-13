import { cn } from "@/lib/utils";
import Link from "next/link";

type Props = {
  className?: string;
  paths: {
    href?: string;
    title: string;
    className?: string;
  }[];
};

export function HeaderTitle({ paths, className }: Props) {
  return (
    <h1
      className={cn(
        "line-clamp-1 grow text-xl font-semibold md:text-2xl",
        className,
      )}
    >
      {paths.map(({ href, title, className }, index) => (
        <>
          {href ? (
            <Link
              key={href}
              href={href}
              className={cn("text-primary hidden sm:inline-block", className)}
            >
              {title}
            </Link>
          ) : (
            title
          )}

          {index !== paths.length - 1 && (
            <span className="hidden sm:inline-block">&nbsp;/&nbsp;</span>
          )}
        </>
      ))}
    </h1>
  );
}
