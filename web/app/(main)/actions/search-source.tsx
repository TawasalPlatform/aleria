import { LoaderOrTitle } from "@/app/(main)/actions/loader-or-title";
import { Source } from "@/types/common";
import { Book, ChevronRight } from "lucide-react";
import { memo } from "react";

type Params = { query: string };

type Result = { error?: string; organic?: Source[] };

export const SearchSource = memo(
  ({ params, result }: { result: Result; params: Params }) => {
    const { query } = params;
    const { error, organic: sources } = result || {};

    if (error) {
      return (
        <p className="flex items-center font-semibold text-red-700">
          <ChevronRight size={20} className="mr-1" /> Search action returned
          error: {error}
        </p>
      );
    }

    const isLoading = !sources;
    const loadingTitle = `Searching "${query ?? ""}" online...`;
    const resultTitle = `Sources:`;

    return (
      <div className="flex max-w-[650px] flex-col gap-2">
        <LoaderOrTitle
          isLoading={isLoading}
          loadingTitle={loadingTitle}
          resultTitle={resultTitle}
          resultIcon={Book as any}
        />

        <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
          {sources?.slice(0, 6).map((source) => {
            const domain = new URL(source.link).hostname;

            return (
              <a
                href={source.link}
                target="_blank"
                key={source.link}
                className="hover:text-muted-foreground bg-muted/50 hover:bg-muted/40 flex cursor-pointer flex-col justify-between gap-2 rounded-lg px-4 py-3"
                title={source.title}
              >
                <p className="dark:text-primary mb-1 truncate">
                  {source.title}
                </p>

                <div className="text-muted-foreground flex gap-1 text-xs">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`https://www.google.com/s2/favicons?domain=${domain}&sz=32`}
                    alt="source"
                    width="18"
                    height="18"
                    className="rounded-sm"
                  />
                  <p className="overflow-x-hidden truncate">
                    {domain.replace("www.", "")}{" "}
                  </p>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    );
  },
);

SearchSource.displayName = "SearchSource";
