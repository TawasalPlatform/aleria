import { LoaderOrTitle } from "@/app/(main)/actions/loader-or-title";
import { Button } from "@/components/ui/button";
import { removeFilenameAndUserId } from "@/lib/utils";
import _ from "lodash";
import { ChevronRight, FileIcon } from "lucide-react";
import Link from "next/link";

function getUnique(fileNames: { name: string; path: string }[]) {
  return (
    fileNames && _.uniq(fileNames?.map(({ name, path }) => ({ name, path })))
  );
}

type Result = {
  error?: string;
  data: { name: string; path: string }[];
};

type Params = {
  query: string;
};

export const RetrieveDocs = ({
  result,
  params,
}: {
  result: Result;
  params: Params;
}) => {
  if (result?.error) {
    return (
      <p className="flex items-center font-semibold text-red-700">
        <ChevronRight size={20} /> Retrieval action returned error:{" "}
        {result.error}
      </p>
    );
  }

  const isLoading = !result?.data;
  const loadingTitle = `Retrieving files by query ${params?.query}`;
  const resultTitle = `Retrieved by query ${params?.query}:`;

  return (
    <div className="flex max-w-[655px] flex-col gap-2">
      <LoaderOrTitle
        isLoading={isLoading}
        loadingTitle={loadingTitle}
        resultTitle={resultTitle}
        resultIcon={
          ChevronRight as React.ComponentType<{ size: number }> | null
        }
      />

      {result?.data && (
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
          {getUnique(result?.data)?.map(({ name, path }, index) => (
            <Button title={name} variant="outline" asChild key={index}>
              <Link
                key={index}
                href={`/dataroom?path=${removeFilenameAndUserId(path)}`}
              >
                <FileIcon size={16} className="shrink-0" />
                <p className="ml-1 truncate text-sm">{name as string}</p>
              </Link>
            </Button>
          ))}
        </div>
      )}
    </div>
  );
};
