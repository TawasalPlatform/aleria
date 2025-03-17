import { generate_bar_chart as Chart } from "@/app/(main)/fluid/generate_bar_chart";
import { search as SearchResults } from "@/app/(main)/fluid/search";
import { CodeBlock, Pre } from "@/components/chat/code-block";
import { db, runs } from "@aleria/db";
import { eq } from "drizzle-orm";
import { MDXRemote } from "next-mdx-remote/rsc";
import { ReactNode } from "react";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { closeSingleTags, removeHtmlComments } from "./utils";

export const remarkPlugins = [
  remarkGfm,
  [remarkMath, { singleDollarTextMath: false }],
] as any;

export const rehypePlugins = [
  [rehypeKatex, { throwOnError: false, strict: "ignore" }],
] as any;

const mdComponents = {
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
};

function Container({ children }: { children: ReactNode[] }) {
  return (
    <div className="prose prose-slate dark:prose-invert min-w-screen p-10">
      {children as any}
    </div>
  );
}

const components = {
  h1: (props: any) => (
    <h1 className="line-clamp-1 text-2xl font-semibold" {...props} />
  ),
  h2: (props: any) => (
    <h2 className="line-clamp-1 text-xl font-semibold" {...props} />
  ),
  h3: (props: any) => (
    <h3 className="line-clamp-1 text-lg font-semibold" {...props} />
  ),
  Chart(props: any) {
    return <Chart {...props} />;
  },
  Container: (props: { children: ReactNode[] }) => <Container {...props} />,
  SearchResults: (props: any) => <SearchResults {...props} />,
  ...mdComponents,
};

export default async function Page(props: {
  params: Promise<{ runId: string; team: string }>;
}) {
  const params = await props.params;

  const { runId, team } = params;

  const run = await db.query.runs.findFirst({ where: eq(runs.id, runId) });

  return (
    <>
      <MDXRemote
        source={`
        <Container>
          ${closeSingleTags(removeHtmlComments(run?.report || ""))}
        </Container>
        `}
        components={components as any}
        options={{
          scope: {},
          mdxOptions: {
            remarkPlugins: remarkPlugins,
            rehypePlugins: rehypePlugins,
            format: "mdx",
          },
        }}
      />
    </>
  );
}
