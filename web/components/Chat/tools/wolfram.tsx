import { ToolArgs, ToolResult } from "@/types/common";
import { Check, FunctionSquare, Loader2 } from "lucide-react";

interface props {
  params?: ToolArgs | undefined;
  result?: ToolResult | undefined;
}

export const WolframAlpha = ({ result, params }: props) => {
  return (
    <div className="min-w-[35rem] px-2">
      <div className="text-left flex justify-between items-center">
        <p className="flex text-primary">
          <FunctionSquare size={24} className="mr-1" /> Using WolframAlpha for `
          {params?.input}`
        </p>

        {!result && <Loader2 size={24} className="animate-spin" />}
        {result && <Check size={24} className="text-primary" />}
      </div>
      {/* <pre className="break-words max-w-[550px] overflow-auto">
        {JSON.stringify({ params, result }, null, 2)}
      </pre> */}
    </div>

    // return (
    //   <div className="border rounded-lg flex flex-1 flex-col">
    //     <div className="flex items-start p-4">
    //       <div className="flex items-start gap-4 text-sm">
    //         <Avatar>
    //           <AvatarImage alt={params.to_email} />
    //           <AvatarFallback>
    //             {params.to_email
    //               .split(" ")
    //               .map((chunk: string) => chunk[0])
    //               .join("")}
    //           </AvatarFallback>
    //         </Avatar>
    //         <div className="grid gap-1">
    //           <p className="font-semibold flex gap-2 items-center">
    //             {params.to_email}
    //             {!result && <Loader2 size={16} className="animate-spin" />}
    //             {result && <Check size={16} className="text-primary" />}
    //           </p>
    //           <p className="line-clamp-1 text-xs">{params.subject}</p>
    //           <p className="line-clamp-1 text-xs">
    //             <span className="font-medium">Reply-To:</span> {params.to_email}
    //           </p>
    //         </div>
    //       </div>
    //       <div className="ml-auto text-right text-muted-foreground">
    //         <span className="text-xs">{format(new Date(), "PPpp")}</span>
    //       </div>
    //     </div>
    //     <Separator />
    //     <div className="flex-1 whitespace-pre-wrap p-4 text-sm">
    //       <Markdown className="prose prose-slate prose-sm dark:prose-invert">
    //         {params.body_markdown}
    //       </Markdown>
    //     </div>

    //     {result?.error && (
    //       <p className="text-red-700 font-semibold flex items-center">
    //         <ChevronRight size={20} /> Error: {result?.error}
    //       </p>
    //     )}
    //   </div>
  );
};
