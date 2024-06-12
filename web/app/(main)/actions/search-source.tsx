import { LoaderOrTitle } from "@/app/(main)/actions/loader-or-title";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Source } from "@/types/common";
import { Book, ChevronRight, Newspaper } from "lucide-react";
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
  query: string;
};

type Result = {
  error?: string;
  organic?: Source[];
  news_results?: NewsResult[];
};

function TopStories({ news }: { news: NewsResult[] }) {
  return (
    <Carousel>
      <CarouselPrevious className="bg-card" />
      <CarouselContent className="-ml-2">
        {news?.map((story) => {
          return (
            <CarouselItem
              key={story.link}
              className="bg-muted/50 ml-2 basis-3/5 rounded-lg pl-0"
            >
              <a
                href={story.link}
                target="_blank"
                key={story.link}
                className="hover:text-muted-foreground hover:bg-muted/40 flex cursor-pointer gap-2"
                title={story.title}
              >
                <Image
                  src={story.thumbnail}
                  alt={story.title}
                  width={96}
                  height={96}
                  className="h-24 w-24 grow-0 rounded-sm"
                />
                <div className="flex flex-col justify-between py-2 pr-2">
                  <p className="dark:text-primary mb-1">
                    {story.title.slice(0, 70)}
                    {story.title.length > 70 ? "..." : ""}
                  </p>

                  <div className="text-muted-foreground/50 flex gap-1 text-xs">
                    {story.date}
                  </div>
                </div>
              </a>
            </CarouselItem>
          );
        })}
      </CarouselContent>
      <CarouselNext className="bg-card" />
    </Carousel>
  );
}

export const SearchSource = memo(
  ({ params, result }: { result: Result; params: Params }) => {
    const { query } = params;
    const { error, organic: sources, news_results: newsResult } = result || {};

    if (error) {
      return (
        <p className="flex items-center font-semibold text-red-700">
          <ChevronRight size={20} className="mr-1" /> Search action returned
          error: {error}
        </p>
      );
    }

    const isLoading = !(sources || newsResult);
    const loadingTitle = `Searching "${query ?? ""}" online...`;
    const resultTitle = newsResult ? `Top Stories:` : `Sources:`;
    const resultIcon = newsResult ? Newspaper : Book;

    return (
      <div className="flex max-w-[650px] flex-col gap-2">
        <LoaderOrTitle
          isLoading={isLoading}
          loadingTitle={loadingTitle}
          resultTitle={resultTitle}
          resultIcon={resultIcon as any}
        />

        {newsResult && <TopStories news={newsResult} />}

        {sources && (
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
        )}
      </div>
    );
  },
);

SearchSource.displayName = "SearchSource";
