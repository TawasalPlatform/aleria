import { LoaderOrTitle } from "@/app/(main)/actions/loader-or-title";
import { FunctionSquare } from "lucide-react";

type Params = {
  input: string;
};

type Result = any;

export const WolframAlpha = ({
  params,
  result,
}: {
  params: Params;
  result: Result;
}) => {
  const isLoading = !result;
  const loadingTitle = `Asking WolframAlpha for "${params?.input}"`;
  const resultTitle = `Used WolframAlpha for "${params?.input}"`;

  return (
    <div className="flex max-w-[650px] flex-col gap-2">
      <LoaderOrTitle
        isLoading={isLoading}
        loadingTitle={loadingTitle}
        resultTitle={resultTitle}
        resultIcon={FunctionSquare as any}
      />
    </div>
  );
};
