import { LoaderOrTitle } from "@/app/(main)/fluid/loader-or-title";
import { useTranslations } from "@/i18n/provider";
import { ChevronRight } from "lucide-react";
import Image from "next/image";
import { memo } from "react";

type NewsResult = {
  title: string;
  link: string;
  source: string;
  snippet: string;
  date: string;
  thumbnail: string;
};

type Params = {
  query?: string;
};

type Result = {
  error?: string;
  organic?: {
    position: number;
    title: string;
    link: string;
    displayed_link: string;
    snippet: string;
    about_this_result: {
      source: {
        description: string;
        source_info_link: string;
        security: string;
        icon: string;
      };
      keywords: string[];
      related_keywords: string[];
      languages: string[];
      regions: string[];
    };
    cached_page_link: string;
    related_pages_link: string;
  }[];
  news_results?: NewsResult[];
};

export function TopStories({ news }: { news: NewsResult[] }) {
  return (
    <div className="scrollbar-hide -me-4 flex gap-2 overflow-x-scroll rounded-xl pe-4 md:me-0 md:max-w-[655px] md:pe-0">
      {news?.map((story) => {
        return (
          <a
            href={story?.link}
            key={story?.link}
            target="_blank"
            className="bg-muted/50 hover:bg-muted/40 hover:text-muted-foreground flex w-full shrink-0 basis-2/3 cursor-pointer items-center gap-2 rounded-lg p-2 align-middle"
            title={story?.title}
          >
            {story?.thumbnail && story?.title && (
              <Image
                src={story.thumbnail}
                alt={story.title}
                width={96}
                height={96}
                className="h-24 w-24 grow-0 rounded-sm"
              />
            )}
            <div className="flex flex-col justify-between py-2 pe-2">
              <p className="dark:text-primary mb-1">
                {story?.title.slice(0, 70)}
                {story?.title.length > 70 ? "..." : ""}
              </p>

              <div className="text-muted-foreground/50 flex gap-1 text-xs">
                {story?.date}
              </div>
            </div>
          </a>
        );
      })}
    </div>
  );
}

export const search = memo(
  ({
    content: { params, result },
  }: {
    content: { params: Params; result: Result };
  }) => {
    const t = useTranslations();
    const { query } = params;
    const { error, organic: sources, news_results: newsResult } = result || {};

    if (error) {
      return (
        <p className="flex items-center font-semibold text-red-700">
          <ChevronRight size={20} className="me-1" /> {t.error}
        </p>
      );
    }

    const isLoading = !(sources || newsResult);
    const loadingTitle = t.format(t.searchLoadingTitle, { query });
    return (
      <>
        <LoaderOrTitle isLoading={isLoading} loadingTitle={loadingTitle} />

        {sources && (
          <div className="animate-fadeIn ice flex gap-2 rounded-lg px-3 py-1 md:max-w-[655px] md:grid-cols-3">
            <div className="flex basis-1/4">
              {sources.map((source) => {
                const domain = new URL(source.link).hostname;

                return (
                  <div
                    key={source.link}
                    className="text-muted-foreground -mr-2.5 flex max-h-6 gap-1 text-xs"
                  >
                    <img
                      src={`https://www.google.com/s2/favicons?domain=${domain}&sz=32`}
                      alt="source"
                      width="24"
                      height="24"
                      className="rounded-sm"
                    />
                    {/* <p className="truncate overflow-x-hidden">
                          {domain.replace("www.", "")}{" "}
                        </p> */}
                  </div>
                );
              })}
            </div>
            <p className="-ml-2">
              found {sources.length} sources by query{" "}
              <span className="text-primary" title={params.query}>
                {params.query}
              </span>
            </p>
          </div>
        )}
      </>
    );
  },
);

search.displayName = "SearchSource";
