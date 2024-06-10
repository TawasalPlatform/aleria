import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export const QueryStatusPanel = ({ query }: { query: string }) => {
  return (
    <div className="flex h-full flex-col justify-center">
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <p
              className="text-muted-foreground/50 cursor-pointer text-xs"
              onClick={() => {
                navigator.clipboard.writeText(query);
              }}
            >
              {query?.slice(0, 150)}
            </p>
          </TooltipTrigger>
          <TooltipContent>{query}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
};
