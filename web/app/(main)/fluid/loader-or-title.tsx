import { cn } from "@/lib/utils";
import { Check, ChevronRight, Loader2, LucideProps } from "lucide-react";
import { ForwardRefExoticComponent, ReactNode } from "react";

type Props = {
  isLoading?: boolean;
  loadingTitle: ReactNode;
  resultTitle?: ReactNode | JSX.Element;
  resultIcon?: ForwardRefExoticComponent<LucideProps> | null;
  resultClassName?: string;
  error?: string;
};

export function LoaderOrTitle({
  isLoading,
  loadingTitle,
  resultTitle,
  resultIcon,
  resultClassName,
  error,
}: Props) {
  const className = cn(
    "sm:px-3 flex gap-1 items-center align-middle text-lg whitespace-pre-wrap max-w-[655px]",
    !isLoading && "text-primary",
    !error && isLoading && "text-orange-500 animate-pulse",
    error && "text-muted-foreground",
  );

  const Icon = resultIcon !== undefined ? resultIcon : Check;

  if (error) {
    return (
      <p className={className}>
        <ChevronRight size={20} className="shrink-0" />
        {/* {error} */}
        Error occured while performing action
      </p>
    );
  }

  if (!error && isLoading) {
    return (
      <p className={className}>
        <Loader2 size={20} className="shrink-0 animate-spin" />
        {loadingTitle}
      </p>
    );
  }

  if (!isLoading && resultTitle) {
    return (
      <p className={cn(className, resultClassName)}>
        {Icon && <Icon size={20} className="shrink-0" />} {resultTitle}
      </p>
    );
  }

  return null;
}
