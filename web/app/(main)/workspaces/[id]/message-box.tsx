"use client";

import { CodeBlock, Pre } from "@/components/chat/code-block";
import { cn } from "@/lib/utils";

import Markdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";

export function Message({
  content,
  className,
}: {
  content: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "bg-primary/10 prose dark:prose-invert max-w-fit rounded-3xl p-3",
        className,
      )}
      role="assistant"
    >
      <Markdown
        remarkPlugins={[
          remarkGfm,
          [remarkMath, { singleDollarTextMath: false }],
        ]}
        rehypePlugins={[
          [rehypeKatex, { throwOnError: false, strict: "ignore" }],
        ]}
        components={{
          pre: Pre,
          code: CodeBlock,
          img: (props) => {
            return (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                alt="generated-image"
                {...props}
                className="not-prose my-1 rounded-2xl"
              />
            );
          },
        }}
      >
        {content}
      </Markdown>
    </div>
  );
}
