import { Book, ChevronRight, Loader2 } from "lucide-react";
import { memo } from "react";

export interface Source {
  link: string;
}

export const prompt = `- Online search:
  \`{function_name:"get_with_params",params:{url:'${process.env.NEXT_PUBLIC_API_URL}/search',query:"search_query"}}\`
`;

export const SearchSource = memo(
  (props: {
    sources?: Source[] | undefined;
    query?: string | undefined;
    error?: string | undefined;
  }) => {
    if (props.error) {
      return (
        <p className="text-red-700 font-semibold flex items-center">
          <ChevronRight size={20} className="mr-1" /> Search tool returned
          error: {props.error}
        </p>
      );
    }
    if (!props.sources) {
      return (
        <p className="flex text-primary items-center align-middle">
          <Loader2 size={20} className="mr-1 animate-spin" /> Searching &apos;
          {props.query ?? ""}&apos; online...
        </p>
      );
    }

    return (
      <div className="flex flex-col gap-2 w-[60%]">
        <p className="text-primary flex items-center gap-2">
          <Book size={16} />
          Sources:
        </p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {props.sources.map((source) => {
            const domain = new URL(source.link).hostname;

            return (
              <a
                href={source.link}
                target="_blank"
                key={source.link}
                className="flex items-center gap-2 justify-between rounded-full px-4 py-2 bg-card text-sm text-muted-foreground border hover:bg-primary/20 cursor-pointer"
              >
                <p className="overflow-x-hidden truncate">
                  {domain.replace("www.", "")}{" "}
                </p>
                <picture>
                  <img
                    src={`https://www.google.com/s2/favicons?domain=${domain}&sz=32`}
                    alt="source"
                    width="12"
                    height="12"
                  />
                </picture>
              </a>
            );
          })}
        </div>
      </div>
    );
  },
);

SearchSource.displayName = "SearchSource";
