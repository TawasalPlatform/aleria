import { cn } from "@/lib/utils";
import Link from "next/link";
import { Fragment } from "react";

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
        "line-clamp-1 text-xl font-semibold md:text-2xl",
        className,
      )}
    >
      {paths.map(({ href, title, className: pathClassName }, index) => (
        <Fragment key={href + title}>
          {href ? (
            <Link
              href={href}
              className={cn(
                "text-primary hidden sm:inline-block",
                pathClassName,
              )}
            >
              {title}
            </Link>
          ) : (
            <span title={title} className={pathClassName}>
              {title}
            </span>
          )}

          {index !== paths.length - 1 && (
            <span className="hidden sm:inline-block">&nbsp;/&nbsp;</span>
          )}
        </Fragment>
      ))}
    </h1>
  );
}
