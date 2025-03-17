"use client";

import { CodeBlock, Pre } from "@/components/chat/code-block";
import { cn } from "@/lib/utils";

import Markdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";

export function MessageBox({
  content,
  className,
}: {
  content: string;
  className?: string;
}) {
  return (
    <div className={cn(className)} role="assistant">
      <Markdown
        remarkPlugins={[
          remarkGfm,
          [remarkMath, { singleDollarTextMath: false }],
        ]}
        rehypePlugins={[
          [rehypeKatex, { throwOnError: false, strict: "ignore" }],
        ]}
        components={
          {
            pre: Pre,
            code: CodeBlock,
            img: (props: any) => {
              return (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  alt="generated-image"
                  {...props}
                  className="not-prose my-1 rounded-2xl"
                />
              );
            },
          } as any
        }
      >
        {content}
      </Markdown>
    </div>
  );
}
