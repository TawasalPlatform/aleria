import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Step } from "@aleria/db";
import { formatDuration, intervalToDuration } from "date-fns";
import { ChevronDown, ChevronUp } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { LoaderOrTitle } from "./loader-or-title";

type Params = {
  prompt: string;
  chatId?: string;
  plan?: Step[];
};

type Result = {
  title: string;
  error?: string;
  elapsedSeconds?: number;
  content?: string;
};

export const WorkspaceCompleted = ({
  params,
  result,
}: {
  params: Params;
  result: Result;
}) => {
  const [open, setOpen] = useState(false);
  const isLoading = !result;
  const loadingTitle = `Finishing workspace..`;

  const duration =
    result?.elapsedSeconds &&
    formatDuration(
      intervalToDuration({ start: 0, end: result.elapsedSeconds * 1000 }),
      {
        format: ["minutes", "seconds"],
      },
    ).replaceAll(" ", " "); // it is non-breaking space

  const resultTitle = (
    <span>
      Workspace "
      <Link href={`/workspaces/${params?.chatId}`}>{result?.title}</Link>"
      completed in {duration}
    </span>
  );

  return (
    <div className="flex w-full max-w-[655px] flex-col gap-1">
      <div>
        <Collapsible open={open}>
          <CollapsibleTrigger asChild>
            <div className="flex items-center justify-between px-2 align-middle">
              <LoaderOrTitle
                isLoading={isLoading}
                loadingTitle={loadingTitle}
                resultTitle={resultTitle}
                error={result?.error}
                resultIcon={null}
              />
              <>
                <Button
                  size="icon"
                  variant="ghost"
                  className="text-muted-foreground/50 hover:text-primary h-6 w-7 rounded-full hover:bg-transparent"
                  onClick={() => setOpen(!open)}
                >
                  {open ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </Button>
              </>
            </div>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-2 space-y-2 px-3">
            <ul className="flex flex-col gap-4">
              {params?.plan &&
                params.plan.map((step) => (
                  <li key={step.id}>
                    <h4 className="font-semibold">{step?.name}</h4>
                    <p className="text-muted-foreground">{step?.details}</p>
                  </li>
                ))}
            </ul>
          </CollapsibleContent>
        </Collapsible>
      </div>
    </div>
  );
};
