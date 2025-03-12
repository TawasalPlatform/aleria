import { LoaderOrTitle } from "@/app/(main)/fluid/loader-or-title";
import { Button } from "@/components/ui/button";
import { sortBy } from "lodash";
import { ChevronRight, FileIcon } from "lucide-react";

type Result = {
  name: string;
  path: string;
}[];

type Params = {
  pageNumbers: string;
};

type Props = {
  content: {
    result?: Result;
    error?: string;
    params: Params;
  };
};

export const retrieve_by_pages = ({
  content: { result, error, params },
}: Props) => {
  const isLoading = !result && !error;
  const loadingTitle = `Retrieving page ${params.pageNumbers}`;

  return (
    <div className="flex w-full max-w-[655px]">
      <LoaderOrTitle
        isLoading={isLoading}
        loadingTitle={loadingTitle}
        resultIcon={ChevronRight}
        error={error}
      />

      {result && (
        <div className="flex w-full flex-col gap-2">
          {sortBy(result, (o) => o.name).map(({ name }) => (
            <Button key={name} variant="outline" className="w-full">
              <FileIcon size={16} className="shrink-0" />
              <p className="ml-1 truncate text-sm">{name}</p>
            </Button>
          ))}
        </div>
      )}
    </div>
  );
};
