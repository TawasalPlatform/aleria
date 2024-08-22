import { LoaderOrTitle } from "@/app/(main)/actions/loader-or-title";
import { Button } from "@/components/ui/button";
import {
  ChevronRight,
  Database,
  FileIcon,
  Folder,
  Link as LinkIcon,
  Table2,
} from "lucide-react";

type Result = {
  error?: string;
  data: { name: string; path: string; kind: string }[];
};

export const FileList = ({
  result,
  feed,
}: {
  result: Result;
  feed?: boolean | undefined;
}) => {
  if (result?.error) {
    return (
      <p className="flex items-center font-semibold text-red-700">
        <ChevronRight size={20} /> Error fetching files list: {result.error}
      </p>
    );
  }

  if (result?.data?.length === 0 && feed) {
    return (
      <div>
        <p className="flex items-center font-semibold">
          <ChevronRight size={20} /> There are no uploaded files:
        </p>
      </div>
    );
  }

  const isLoading = !result?.data;
  const loadingTitle = `Retrieving files list..`;

  return (
    <div className="flex max-w-[655px] flex-col gap-2">
      <LoaderOrTitle isLoading={isLoading} loadingTitle={loadingTitle} />

      {result?.data && (
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
          {result?.data?.map(({ name, path, kind }, index) => (
            <Button title={name} variant="outline" key={index}>
              {kind === "file" && <FileIcon size={16} className="shrink-0" />}
              {kind === "url" && <LinkIcon size={16} className="shrink-0" />}
              {kind === "folder" && <Folder size={16} className="shrink-0" />}
              {kind === "sqltable" && <Table2 size={16} className="shrink-0" />}
              {kind === "sqlconnection" && (
                <Database size={16} className="shrink-0" />
              )}
              <p className="ml-1 truncate text-sm">{name as string}</p>
            </Button>
          ))}
        </div>
      )}
    </div>
  );
};
