import { LoaderOrTitle } from "@/app/(main)/fluid/loader-or-title";
import { useTranslations } from "@/i18n/provider";
import { Source } from "@/types/common";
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
  organic?: Source[];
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
          <ChevronRight size={20} className="me-1" /> {t.actions.search.error}
        </p>
      );
    }

    const isLoading = !(sources || newsResult);
    const loadingTitle = t.format(t.actions.search.loadingTitle, { query });

    return (
      <>
        <LoaderOrTitle isLoading={isLoading} loadingTitle={loadingTitle} />

        {newsResult ? (
          <TopStories news={newsResult} />
        ) : (
          <>
            {sources && (
              <div className="grid grid-cols-2 gap-2 md:max-w-[655px] md:grid-cols-3">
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
            )}
          </>
        )}
      </>
    );
  },
);

search.displayName = "SearchSource";
