"use client";

import { LoaderOrTitle } from "@/app/(main)/fluid/loader-or-title";
import { Button } from "@/components/ui/button";
import _ from "lodash";
import { ChevronRight, FileIcon } from "lucide-react";
import Link from "next/link";

type Params = {
  query: string;
};

type Result = {
  message: string;
  files: {
    name: string;
    path: string;
    rawData: string | null;
  }[];
};

export const retrieve = ({
  content: { result, params, error },
}: {
  content: {
    result?: Result;
    params: Params;
    error?: any;
  };
}) => {
  const uniqueFiles = _.uniqBy(
    result?.files,
    (file) => `${file.name}-${file.path}`,
  );
  const loadingTitle = `Retrieving files by query ${params?.query}`;
  const isLoading = !result;

  if (error) {
    return (
      <p className="flex items-center font-semibold text-red-700">
        <ChevronRight size={20} />
        retrieval action returned error:
        {error?.message}
      </p>
    );
  }

  return (
    <div className="flex max-w-[655px] flex-col gap-2">
      <LoaderOrTitle
        isLoading={isLoading}
        loadingTitle={loadingTitle}
        resultTitle={result?.message}
        resultIcon={ChevronRight}
      />

      {result?.files && (
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
          {uniqueFiles.map(({ name, path }, index) => (
            <Button
              title={name}
              variant="outline"
              asChild
              key={`${path}-${index}`}
            >
              <Link href="/">
                <FileIcon size={16} className="shrink-0" />
                <p className="ml-1 truncate text-sm">{name}</p>
              </Link>
            </Button>
          ))}
        </div>
      )}
    </div>
  );
};
