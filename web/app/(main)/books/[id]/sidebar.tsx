import { useTranslations } from "@/i18n/provider";
import { Block } from "@/types/common";
import { YooEditor } from "@yoopta/editor";
import Link from "next/link";
import { useState } from "react";

type ExtendedBlock = Block & {
  text: string;
  order: string;
  depth: string;
};

const extractHeaders = (blocks: any) => {
  if (blocks) {
    const headers: ExtendedBlock[] = [];

    for (const blockId in blocks) {
      const block = blocks[blockId];

      if (block.type === "HeadingOne") {
        headers.push({
          id: block?.value[0]?.id,
          type: block?.type,
          text: block?.value[0]?.children[0]?.text,
          order: block?.meta?.order,
          depth: block?.meta?.depth,
          value: block?.value,
          meta: block?.meta,
        });
      }
    }

    return headers;
  }
};

export default function Sidebar({ editor }: { editor: YooEditor }) {
  const t = useTranslations();
  const [blocks, setBlocks] = useState<any>(editor.getEditorValue());
  editor.on("change", () => {
    setBlocks(editor.getEditorValue());
  });

  const headers = extractHeaders(blocks);

  return (
    <>
      <div className="mb-6">
        <h1 className="line-clamp-1 grow text-xl font-semibold md:text-2xl">
          {t.books.chapters.title}
        </h1>
        <div className="flex flex-col gap-2">
          <h4 className="text-muted-foreground/70 text-xs">
            {t.books.chapters.subtitle}
          </h4>
          {headers?.map((header) => (
            <Link
              href={`#${header.id}`}
              key={header.id}
              className="text-md group -ml-2 flex justify-between rounded-md px-2 hover:underline"
            >
              {header.text}
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
