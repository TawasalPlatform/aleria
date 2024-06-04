import { Button } from "@/components/ui/button";
import { Check, Copy } from "lucide-react";
import { PropsWithChildren, ReactElement, useEffect, useState } from "react";

import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import theme from "react-syntax-highlighter/dist/esm/styles/prism/one-dark";

import { cn } from "@/lib/utils";

export const Pre = ({ children }: PropsWithChildren) => {
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setCopied(false);
    }, 2500);

    return () => clearTimeout(timer);
  }, [copied]);

  const className = cn(
    "hover:bg-inherit hover:text-inherit -mr-3",
    copied && "text-primary hover:text-primary",
  );

  return (
    <div className="relative not-prose">
      <div className="text-xs pl-2 pr-0 text-muted-foreground flex items-center justify-between absolute right-2 top-2">
        <Button
          size="sm"
          variant="ghost"
          className={className}
          onClick={() => {
            navigator.clipboard.writeText(
              (children as ReactElement)?.props?.children,
            );
            setCopied(true);
          }}
        >
          {!copied ? <Copy size={14} /> : <Check size={14} />}
        </Button>
      </div>

      {children}
    </div>
  );
};

export const CodeBlock = ({
  children,
  className,
  ...rest
}: {
  children?: React.ReactNode;
  className?: string;
}) => {
  const match = /language-(\w+)/.exec(className || "");

  if (match) {
    return (
      <SyntaxHighlighter
        {...rest}
        PreTag="div"
        language={match[1]}
        showLineNumbers
        style={theme}
        className="not-prose !text-sm !rounded-2xl !-mt-2 !-mx-3 !-m-0"
      >
        {String(children).replace(/\n$/, "")}
      </SyntaxHighlighter>
    );
  }

  return (
    <code {...rest} className={className}>
      {children}
    </code>
  );
};
