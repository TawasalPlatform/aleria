import { useState } from "react";
import { Button } from "../ui/button";

export const CodeBlock = (props: { children?: React.ReactNode }) => {
  const [copied, setCopied] = useState<boolean>(false);

  return (
    <div className="bg-card rounded-md w-full">
      <div className="p-3 bg-card-foreground rounded-t-md">
        <div className="text-xs text-gray-400 dark:text-gray-500 flex items-center justify-between">
          <span>
            {/* @ts-ignore */}
            {props.node?.children?.[0]?.properties?.className?.[0]?.replace?.(
              "language-",
              "",
            )}
          </span>
          {/* copy button */}
          <Button
            size="sm"
            className="text-xs h-6"
            onClick={() => {
              navigator.clipboard.writeText(
                // @ts-ignore
                props.node?.children?.[0]?.children?.[0]?.value,
              );
              setCopied(true);
            }}
          >
            {copied ? "Copied!" : "Copy"}
          </Button>
        </div>
      </div>
      <pre className="m-0 w-full overflow-scroll rounded-none bg-none">
        {props.children}
      </pre>
    </div>
  );
};
