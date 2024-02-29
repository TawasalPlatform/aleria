import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Info, Loader2, X } from "lucide-react";
import _ from "lodash";
import { Knowledge } from "@/types/common";

interface ChatTooltip {
  knowledge: Knowledge[] | undefined;
  isDeletingKnowledge: string;
  onDeleteKnowledge: (fileName: string) => void;
}

export const ChatTooltip = ({
  knowledge,
  isDeletingKnowledge,
  onDeleteKnowledge,
}: ChatTooltip) => {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger>
          <p className="text-sm text-muted-foreground flex align-middle items-center md:text-nowrap">
            <Info className="mr-1" size={18} />{" "}
            {_.uniqBy(knowledge, "name").length} docs
          </p>
        </TooltipTrigger>
        {knowledge && knowledge?.length > 0 && (
          <TooltipContent side="bottom" avoidCollisions>
            <ul className="list-disc py-2 pl-4 flex-col gap-1">
              {_.uniqBy(knowledge, "name").map(({ name }, index) => (
                <li key={index} className="flex items-center gap-1">
                  <a
                    href={`${process.env.NEXT_PUBLIC_API_URL}/data/docs/${name}`}
                    className="text-blue-600"
                  >
                    {name}
                  </a>
                  {isDeletingKnowledge === name ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <X size={18} onClick={() => onDeleteKnowledge(name)} />
                  )}
                </li>
              ))}
            </ul>
          </TooltipContent>
        )}
      </Tooltip>
    </TooltipProvider>
  );
};
