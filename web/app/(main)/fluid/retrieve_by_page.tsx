import { LoaderOrTitle } from "@/app/(main)/fluid/loader-or-title";
import { Button } from "@/components/ui/button";
import { ChevronRight, FileIcon } from "lucide-react";

type Result = {
  name: string;
  path: string;
};

type Params = {
  pageNumber: string;
};

type Props = {
  content: {
    result?: Result;
    error?: string;
    params: Params;
  };
};

export const retrieve_by_page = ({
  content: { result, error, params },
}: Props) => {
  const isLoading = !result && !error;
  const loadingTitle = `Retrieving page ${params.pageNumber}`;
  const resultTitle = error ? error : null;

  return (
    <div className="flex w-full max-w-[655px]">
      <LoaderOrTitle
        isLoading={isLoading}
        loadingTitle={loadingTitle}
        resultTitle={resultTitle}
        resultClassName="text-red-500"
        resultIcon={ChevronRight}
      />

      {result && (
        <Button variant="outline" className="flex w-full">
          <FileIcon size={16} className="shrink-0" />
          <p className="ml-1 truncate text-sm">{result.name as string}</p>
        </Button>
      )}
    </div>
  );
};
