import { LoaderOrTitle } from "@/app/(main)/actions/loader-or-title";
import logger from "@/lib/logger";

type Params = {
  url: string;
};

type Result = {
  title: string;
  content: string;
  error?: string;
};

export const LoadUrl = ({
  params,
  result,
}: {
  params: Params;
  result: Result;
}) => {
  try {
    const { hostname } = new URL(params.url);
    const domain = hostname.replace("www.", "");

    const isLoading = !result;
    const loadingTitle = `Loading content from ${domain}...`;

    return (
      <div className="flex max-w-[650px] flex-col gap-2">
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
            className="hover:text-muted-foreground bg-muted/50 hover:bg-muted/40 flex cursor-pointer flex-col justify-between gap-2 rounded-lg px-4 py-3"
            title={result.title}
          >
            <p className="dark:text-primary mb-1 truncate">{result.title}</p>

            <div className="text-muted-foreground flex gap-1 text-xs">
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
