import { LoaderOrTitle } from "@/app/(main)/actions/loader-or-title";
import { FunctionSquare } from "lucide-react";

type Params = {
  query: string;
};

type Result = {
  error?: string;
};

export const WolframAlpha = ({
  params,
  result,
}: {
  params: Params;
  result: Result;
}) => {
  const isLoading = !result;
  const loadingTitle = `Asking WolframAlpha for "${params?.query}"`;
  const resultTitle = `Used WolframAlpha for "${params?.query}"`;

  return (
    <div className="flex max-w-[650px] flex-col gap-2">
      <LoaderOrTitle
        isLoading={isLoading}
        loadingTitle={loadingTitle}
        resultTitle={resultTitle}
        error={result?.error}
        resultIcon={
          FunctionSquare as React.ComponentType<{ size: number }> | null
        }
      />
    </div>
  );
};
