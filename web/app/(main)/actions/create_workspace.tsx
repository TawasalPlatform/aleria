import { LoaderOrTitle } from "@/app/(main)/actions/loader-or-title";
import Link from "next/link";

type Params = {
  prompt: string;
};

type Result = {
  title: string;
  id: string;
  error?: string;
};

export const CreateWorkspace = ({
  params,
  result,
}: {
  params: Params;
  result: Result;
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
        error={result?.error}
        resultIcon={null}
      />
    </div>
  );
};
