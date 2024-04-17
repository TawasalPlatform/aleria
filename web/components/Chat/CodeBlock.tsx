import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "../ui/button";

export const CodeBlock = (props: { children?: React.ReactNode }) => {
  const [copied, setCopied] = useState<boolean>(false);

  return (
    <div className="bg-card rounded-md">
      <div className="px-3 pr-0 bg-card-foreground rounded-t-md">
        <div className="text-xs text-gray-400 dark:text-gray-500 flex items-center justify-between">
          <span>
            {/* @ts-expect-error idk */}
            {props.node?.children?.[0]?.properties?.className?.[0]?.replace?.(
              "language-",
              "",
            )}
          </span>

          <Button
            size="icon"
            variant="ghost"
            className="hover:bg-inherit hover:text-inherit"
            onClick={() => {
              navigator.clipboard.writeText(
                // @ts-expect-error idk
                props.node?.children?.[0]?.children?.[0]?.value,
              );
              setCopied(true);
            }}
          >
            {!copied ? <Copy size={14} /> : <Check size={14} />}
          </Button>
        </div>
      </div>
      <pre className="m-0 w-full overflow-scroll rounded-none bg-none">
        {props.children}
      </pre>
    </div>
  );
};
