import { LoaderOrTitle } from "@/app/(main)/fluid/loader-or-title";
import { ChevronRight } from "lucide-react";

type Result = { name: string; path: string; kind: string }[];

export const list_files = ({
  content: { result, error },
  feed,
}: {
  content: {
    result?: Result;
    error?: string;
  };
  feed?: boolean | undefined;
}) => {
  if (error) {
    return (
      <p className="flex items-center font-semibold text-red-700">
        <ChevronRight size={20} /> Error fetching files list: {error}
      </p>
    );
  }

  if (result?.length === 0 && feed) {
    return (
      <div>
        <p className="flex items-center font-semibold">
          <ChevronRight size={20} /> There are no uploaded files:
        </p>
      </div>
    );
  }

  const isLoading = !result;
  const loadingTitle = `Retrieving files list..`;

  return (
    <div className="flex w-full max-w-[655px] flex-col gap-2">
      <LoaderOrTitle isLoading={isLoading} loadingTitle={loadingTitle} />

      {/* {result &&
        transformToHierarchy(result).map((node, index) => (
          <SourceItem
            key={index}
            node={node}
            chatId={"wDrziHe"}
            userId={"52e7f18c-cc96-4394-9531-3fcffca8a402"}
          />
        ))} */}
    </div>
  );
};
