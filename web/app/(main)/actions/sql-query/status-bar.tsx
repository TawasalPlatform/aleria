import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export const QueryStatusPanel = ({ query }: { query: string }) => {
  return (
    <div className="flex flex-col h-full justify-center">
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <p
              className="text-muted-foreground/50 text-xs cursor-pointer"
              onClick={() => {
                navigator.clipboard.writeText(query);
              }}
            >
              {query.slice(0, 150)}
            </p>
          </TooltipTrigger>
          <TooltipContent>{query}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
};
