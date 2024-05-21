import { Button } from "@/components/ui/button";
import { RetrieveDocsToolResult, ToolArgs } from "@/types/common";
import _ from "lodash";
import { ChevronRight, FileIcon, Loader2 } from "lucide-react";
import Link from "next/link";

export const RetrieveDocs = ({
  result,
  args,
}: {
  result: RetrieveDocsToolResult;
  args: ToolArgs | undefined;
}) => {
  if (result?.error) {
    return (
      <p className="text-red-700 font-semibold flex items-center">
        <ChevronRight size={20} /> Retrieval tool returned error: {result.error}
      </p>
    );
  }

  if (!result?.data?.length) {
    return (
      <p className="flex text-primary items-center align-middle">
        <Loader2 size={20} className="mr-1 animate-spin" /> Retrieving files by
        query &quot;{args?.query}&quot;
      </p>
    );
  }

  if (result?.data) {
    const fileNames = _.uniq(
      result?.data.map(({ description }) => description),
    );

    return (
      <div className="flex flex-col gap-2 w-[60%]">
        <p className="text-primary flex items-center">
          <ChevronRight size={20} className="mr-1" />
          Retrieved by query &quot;{args?.query}&quot;:
        </p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {fileNames.map((name, index) => (
            <Button variant="outline" asChild key={index}>
              <Link
                key={index}
                href={`${process.env.NEXT_PUBLIC_API_URL}/data/docs/${name}`}
              >
                <FileIcon size={16} />
                <p className="text-sm ml-1 truncate">{name as string}</p>
              </Link>
            </Button>
          ))}
        </div>
      </div>
    );
  }
};
