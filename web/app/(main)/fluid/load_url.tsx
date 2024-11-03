import { LoaderOrTitle } from "@/app/(main)/fluid/loader-or-title";
import logger from "@/lib/logger";
import { cn } from "@/lib/utils";

type Params = {
  url: string;
};

type Result = {
  title: string;
  description?: string;
  content: string;
  error?: string;
};

export const load_url = ({
  content: { params, result },
  isSelected,
}: {
  content: {
    params: Params;
    result: Result;
  };
  isSelected: boolean;
}) => {
  try {
    const { hostname } = new URL(params.url);
    const domain = hostname.replace("www.", "");

    const isLoading = !result;
    const loadingTitle = `Loading content from ${domain}...`;

    return (
      <div className="flex w-full max-w-[655px] flex-col gap-1">
        <LoaderOrTitle
          isLoading={isLoading}
          loadingTitle={loadingTitle}
          error={result?.error}
        />
        {result && (
          <a
            href={params.url}
            target="_blank"
            key={params.url}
            className={cn(
              "hover:text-muted-foreground bg-muted/50 hover:bg-muted/40 flex cursor-pointer flex-col justify-between gap-2 rounded-lg px-4 py-3",
              isSelected && "bg-muted",
            )}
            title={result.title}
          >
            {result.title && (
              <h4 className="dark:text-primary line-clamp-1">{result.title}</h4>
            )}
            {result.description && (
              <p className="text-sm">{result.description}</p>
            )}

            <div className="text-muted-foreground mt-3 flex gap-1 text-xs">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://www.google.com/s2/favicons?domain=${domain}&sz=32`}
                alt="source"
                width="18"
                height="18"
                className="rounded-sm"
              />
              <p className="overflow-x-hidden truncate">{domain}</p>
            </div>
          </a>
        )}
      </div>
    );
  } catch (e) {
    logger.error("load-url error", { e });

    return null;
  }
};
