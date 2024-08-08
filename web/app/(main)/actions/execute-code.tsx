import { LoaderOrTitle } from "@/app/(main)/actions/loader-or-title";
import { CodeBlock } from "@/components/chat/code-block";
import _ from "lodash";
import { ChevronRight, Code } from "lucide-react";

function getUnique(fileNames: { name: string; path: string }[]) {
  return _.uniq(fileNames.map(({ name, path }) => ({ name, path })));
}

type Result = {
  error?: string;
  success: boolean;
  output_files: any[];
  final_expression: number | string;
  std_out: string;
  std_err: string;
  code_runtime: number;
};

type Params = {
  code: string;
};

export const ExecuteCode = ({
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

  const isLoading = !result?.success;
  const loadingTitle = `Executing code`;
  const resultTitle = `Executed code`;

  return (
    <div className="flex max-w-[655px] flex-col gap-2">
      <LoaderOrTitle
        isLoading={isLoading}
        loadingTitle={loadingTitle}
        resultTitle={resultTitle}
        resultIcon={Code as React.ComponentType<{ size: number }> | null}
      />

      <CodeBlock>{params.code}</CodeBlock>
      <CodeBlock>{result.std_out}</CodeBlock>
    </div>
  );
};
