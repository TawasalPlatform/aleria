import { LoaderOrTitle } from "@/app/(main)/fluid/loader-or-title";
import { FunctionSquare } from "lucide-react";

type Params = {
  query: string;
};

type Result = string;

type Error = string;

export const wolfram = ({
  content: { params, result, error },
}: {
  content: {
    params: Params;
    result?: Result;
    error?: Error;
  };
}) => {
  const isLoading = !result && !error;
  const loadingTitle = `asking WolframAlpha for "${params?.query}"`;
  const resultTitle = `used WolframAlpha for "${params?.query}"`;

  return (
    <div className="flex max-w-[655px] flex-col gap-2 px-3">
      <LoaderOrTitle
        isLoading={isLoading}
        loadingTitle={loadingTitle}
        resultTitle={resultTitle}
        error={error}
        resultIcon={FunctionSquare}
      />
    </div>
  );
};
