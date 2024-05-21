import { ToolArgs, ToolResult } from "@/types/common";
import { Check, FunctionSquare, Loader2 } from "lucide-react";

interface props {
  params?: ToolArgs | undefined;
  result?: ToolResult | undefined;
}

export const prompt = `- Science, math, or chemistry queries:
  \`{function_name:"get_with_params",params:{url:'https://www.wolframalpha.com/api/v1/llm-api',input:"query",appid:'22R4K9-5GEWPAY7AL'}}\`
`;

export const WolframAlpha = ({ result, params }: props) => {
  return (
    <div className="min-w-[35rem] px-2 w-[60%]">
      <div className="text-left flex justify-between items-center">
        <p className="flex text-primary">
          <FunctionSquare size={24} className="mr-1" /> Using WolframAlpha for &apos;
          {params?.input}&apos;
        </p>

        {!result && <Loader2 size={24} className="animate-spin" />}
        {result && <Check size={24} className="text-primary" />}
      </div>
    </div>
  );
};
