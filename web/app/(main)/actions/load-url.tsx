import { LoaderOrTitle } from "@/app/(main)/actions/loader-or-title";

type Params = {
  url: string;
};

type Result = {
  title: string;
  content: string;
};

export const LoadUrl = ({
  params,
  result,
}: {
  params: Params;
  result: Result;
}) => {
  const { hostname } = new URL(params.url);
  const domain = hostname.replace("www.", "");

  const isLoading = !result;
  const loadingTitle = `Loading content from ${domain}...`;

  return (
    <div className="flex flex-col gap-2">
      <LoaderOrTitle isLoading={isLoading} loadingTitle={loadingTitle} />
      {result && (
        <a
          href={params.url}
          target="_blank"
          key={params.url}
          className="flex flex-col justify-between gap-2 hover:text-muted-foreground rounded-lg px-4 py-3 bg-muted/50 hover:bg-muted/40 cursor-pointer"
          title={result.title}
        >
          <p className="mb-1 dark:text-primary truncate">{result.title}</p>

          <div className="flex text-xs gap-1 text-muted-foreground">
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
};
