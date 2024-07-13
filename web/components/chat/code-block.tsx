"use client";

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
    <div className="not-prose relative">
      <div className="text-muted-foreground absolute right-2 top-2 flex items-center justify-between pl-2 pr-0 text-xs">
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
        className="not-prose !bg-muted/30 span !-m-0 !-mx-3 !-mt-2 !rounded-2xl !text-sm"
      >
        {String(children).replace(/\n$/, "")}
      </SyntaxHighlighter>
    );
  }

  return (
    <code {...rest} className={cn(className, "!bg-muted/50")}>
      {children}
    </code>
  );
};
