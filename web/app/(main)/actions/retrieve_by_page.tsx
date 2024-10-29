import { LoaderOrTitle } from "@/app/(main)/actions/loader-or-title";
import { Button } from "@/components/ui/button";
import { ChevronRight, FileIcon } from "lucide-react";

type Result = {
  error?: string;
  data: { name: string; path: string }[];
};

type Params = {
  pageNumber: string;
};

export const retrieve_by_page = ({
  result,
  params,
  ...props
}: {
  result: Result;
  params: Params;
}) => {
  const isLoading = !result?.data && !result?.error;
  const loadingTitle = `Retrieving page ${params.pageNumber}`;
  const resultTitle = result?.error ? result.error : null;

  return (
    <div className="flex w-full max-w-[655px]">
      <LoaderOrTitle
        isLoading={isLoading}
        loadingTitle={loadingTitle}
        resultTitle={resultTitle}
        resultClassName="text-red-500"
        resultIcon={ChevronRight}
      />

      {result?.data && (
        <Button variant="outline" className="flex w-full">
          <FileIcon size={16} className="shrink-0" />
          <p className="ml-1 truncate text-sm">{result.data.name as string}</p>
        </Button>
      )}
    </div>
  );
};
