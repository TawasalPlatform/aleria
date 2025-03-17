"use client";

import { Button } from "@/components/ui/button";
import { Check, Copy } from "lucide-react";
import { PropsWithChildren, useEffect, useState } from "react";

import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import theme from "react-syntax-highlighter/dist/esm/styles/prism/one-dark";

import { PopoverContent } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { Popover, PopoverTrigger } from "@radix-ui/react-popover";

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
    <pre className="not-prose relative">
      <div className="text-muted-foreground absolute right-2 top-2 flex max-w-[655px] items-center justify-between pl-2 pr-0 text-xs">
        <Button
          size="sm"
          variant="ghost"
          className={className}
          onClick={() => {
            navigator.clipboard.writeText((children as any)?.props.children);
            setCopied(true);
          }}
        >
          {!copied ? <Copy size={14} /> : <Check size={14} />}
        </Button>
      </div>

      {children}
    </pre>
  );
};

interface CodeBlockProps extends SyntaxHighlighter {
  className?: string;
}

export const CodeBlock = ({
  children,
  className,
  ...rest
}: PropsWithChildren<CodeBlockProps>) => {
  const match = /language-(\w+)/.exec(className || "");

  if (match) {
    return (
      <SyntaxHighlighter
        PreTag="div"
        language={match[1]}
        showLineNumbers
        style={theme}
        className="not-prose bg-muted/30! span -m-0! -mx-3! -mt-2! rounded-2xl! text-sm! [text-shadow:none]! max-w-[90vw]"
        {...rest}
      >
        {String(children).replace(/\n$/, "")}
      </SyntaxHighlighter>
    );
  }

  return (
    <code {...rest} className={cn(className, "bg-muted/50!")}>
      {children}
    </code>
  );
};

export const Citation = ({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) => {
  return (
    <span className="inline-block w-4">
      <Popover>
        <PopoverTrigger>{children}</PopoverTrigger>
        <PopoverContent
          align={"start"}
          className="max-w-(--breakpoint-md) flex flex-col gap-2 bg-white text-xs shadow-transparent ring-4 ring-zinc-50"
        >
          <div className="overflow-hidden text-ellipsis whitespace-nowrap font-medium">
            {children}
          </div>
          <div className="flex gap-4">
            {/*{source.primaryImageOfPage?.thumbnailUrl && (*/}
            {/*  <div className="flex-none">*/}
            {/*    <img*/}
            {/*      className="h-16 w-16 rounded"*/}
            {/*      width={source.primaryImageOfPage?.width}*/}
            {/*      height={source.primaryImageOfPage?.height}*/}
            {/*      src={source.primaryImageOfPage?.thumbnailUrl}*/}
            {/*    />*/}
            {/*  </div>*/}
            {/*)}*/}
            <div className="flex-1">
              <div className="line-clamp-4 break-words text-zinc-500">
                {children}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex-1 overflow-hidden">
              <div className="text-primary overflow-hidden text-ellipsis whitespace-nowrap">
                {/*<a title={children} href={children} target="_blank">*/}
                {/*  {children}*/}
                {/*</a>*/}
              </div>
            </div>
            <div className="relative flex flex-none items-center">
              {/*<img*/}
              {/*  className="h-3 w-3"*/}
              {/*  alt={children}*/}
              {/*  src={`https://www.google.com/s2/favicons?domain=${children}&sz=${16}`}*/}
              {/*/>*/}
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </span>
  );
};
