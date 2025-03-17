import { LoaderOrTitle } from "@/app/(main)/fluid/loader-or-title";
import Link from "next/link";

type Params = {
  prompt: string;
};

type Result = {
  message: string;
  title?: string;
  id: string;
};

type Error = string;

export const create_workspace = ({
  content: { params, result, error },
}: {
  content: {
    params: Params;
    result: Result;
    error: Error;
  };
}) => {
  const isLoading = !result;
  const loadingTitle = `Creating workspace...`;
  const resultTitle = (
    <span>
      Workspace "<Link href={`/workspaces/${result?.id}`}>{result?.title}</Link>
      " created
    </span>
  );

  return (
    <div className="flex w-full max-w-[655px] flex-col gap-1 px-3">
      <LoaderOrTitle
        isLoading={isLoading}
        loadingTitle={loadingTitle}
        resultTitle={resultTitle}
        resultClassName="text-muted-foreground"
        error={error}
        resultIcon={null}
      />
    </div>
  );
};
