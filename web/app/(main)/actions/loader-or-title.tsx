import { cn } from "@/lib/utils";
import { Check, ChevronRight, Loader2 } from "lucide-react";

type Props = {
  isLoading?: boolean;
  loadingTitle: string;
  resultTitle?: string;
  resultIcon?: React.ComponentType<{ size: number }> | null;
  error?: string;
};

export function LoaderOrTitle({
  isLoading,
  loadingTitle,
  resultTitle,
  resultIcon,
  error,
}: Props) {
  const className = cn(
    "flex gap-1 items-center align-middle text-lg whitespace-pre-wrap max-w-[650px]",
    !isLoading && "text-primary",
    !error && isLoading && "text-orange-500 animate-pulse",
    error && "text-red-500",
  );

  const Icon = resultIcon ? resultIcon : Check;

  return (
    <p className={className}>
      {error && (
        <>
          <ChevronRight size={20} className="shrink-0" />
          {error}
        </>
      )}
      {!error && isLoading && (
        <>
          <Loader2 size={20} className="shrink-0 animate-spin" />
          {loadingTitle}
        </>
      )}
      {!isLoading && resultTitle && (
        <>
          <Icon size={20} className="shrink-0" /> {resultTitle}
        </>
      )}
    </p>
  );
}
