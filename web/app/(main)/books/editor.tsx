"use client";

import YooptaEditor, { YooEditor } from "@yoopta/editor";

import Accordion from "@yoopta/accordion";
import ActionMenuList from "@yoopta/action-menu-list";
import Blockquote from "@yoopta/blockquote";
import Callout from "@yoopta/callout";
import { HeadingOne, HeadingThree, HeadingTwo } from "@yoopta/headings";
import Link from "@yoopta/link";
import LinkTool, { DefaultLinkToolRender } from "@yoopta/link-tool";
import { BulletedList, NumberedList, TodoList } from "@yoopta/lists";
import {
  Bold,
  CodeMark,
  Highlight,
  Italic,
  Strike,
  Underline,
} from "@yoopta/marks";
import Paragraph from "@yoopta/paragraph";
import Toolbar from "@yoopta/toolbar";

import styles from "./editor.module.css";

import { useTranslations } from "@/i18n/provider";
import { useSocketOn } from "@/lib/socket/client";
import { Block } from "@/types/common";
import { Book } from "@aleria/db";
import { throttle } from "lodash";
import { nanoid } from "nanoid";
import { useEffect, useRef, useState } from "react";
import { CustomActionList } from "./action-menu";
import { saveBookChanges } from "./actions";
import { CustomToolBar } from "./toolbar";

const plugins = [
  Paragraph.extend({
    options: {
      HTMLAttributes: {
        className: "text-foreground bg-background fill-foreground",
      },
    },
  }),
  Accordion.extend({
    options: {
      HTMLAttributes: {
        className: "text-foreground bg-background fill-foreground",
      },
    },
  }),
  HeadingOne.extend({
    options: {
      HTMLAttributes: {
        className: "text-foreground bg-background",
      },
    },
  }),
  HeadingTwo.extend({
    options: {
      HTMLAttributes: {
        className: "text-foreground bg-background",
      },
    },
  }),
  HeadingThree.extend({
    options: {
      HTMLAttributes: {
        className: "text-foreground bg-background",
      },
    },
  }),
  Blockquote.extend({
    options: {
      HTMLAttributes: {
        className: "text-foreground bg-background",
      },
    },
  }),
  Callout.extend({
    options: {
      HTMLAttributes: {
        className: "text-foreground bg-background",
      },
    },
  }),
  NumberedList.extend({
    options: {
      HTMLAttributes: {
        className: "text-foreground bg-background",
      },
    },
  }),
  BulletedList.extend({
    options: {
      HTMLAttributes: {
        className: "text-foreground bg-background",
      },
    },
  }),
  TodoList.extend({
    options: {
      HTMLAttributes: {
        className: "text-foreground bg-background",
      },
    },
  }),
  Link.extend({
    options: {
      HTMLAttributes: {
        className: "text-foreground bg-background",
      },
    },
  }),
  // Image.extend({
  //   options: {
  //     HTMLAttributes: {
  //       className: "text-foreground bg-background",
  //     },
  //   },
  // }),
];

const TOOLS = {
  ActionMenu: {
    render: CustomActionList,
    tool: ActionMenuList,
  },
  Toolbar: {
    render: CustomToolBar,
    tool: Toolbar,
  },
  LinkTool: {
    render: DefaultLinkToolRender,
    tool: LinkTool,
  },
};

const MARKS = [Bold, Italic, CodeMark, Underline, Strike, Highlight];

export const Editor = ({
  book,
  editor,
  countWords,
}: {
  book: Book;
  editor: YooEditor;
  countWords: () => void;
}) => {
  const t = useTranslations();
  const [isLoading, setLoading] = useState<boolean>(false);
  const [editorId, setEditorId] = useState<string>(nanoid(7));

  const initialValue = book.content && JSON.parse(book.content);
  const [blocks, setBlocks] = useState(initialValue);
  const selectionRef = useRef(null);

  useEffect(() => {
    const throttledSave = throttle(
      (payload) => saveBookChanges(payload, book.id),
      500,
    );

    editor.on("change", throttledSave);
    editor.on("change", countWords);

    return () => {
      editor.off("change", throttledSave);
    };
  }, [editor, book.id, countWords]);

  useSocketOn(
    "generate_book-chunk",
    ({
      chatId,
      blockId,
      acc,
    }: {
      chatId: string;
      blockId: string;
      acc: string;
    }) => {
      if (chatId) {
        const block: Block = editor.getBlock({
          id: blockId,
        }) as unknown as Block;
        if (block) {
          editor.updateBlock(blockId, {
            value: [
              {
                id: block?.value[0]?.id,
                type: block?.value[0]?.type,
                props: block?.value[0]?.props,
                children: [
                  {
                    text: acc,
                  },
                ],
              },
            ],
          });
          editor.applyChanges();
          editor.emit("change", editor.children);
          setEditorId(nanoid(7));

          const updatedBlocks = editor.getEditorValue();
          setBlocks(updatedBlocks);
        }
      }
    },
  );

  useSocketOn(
    "generate_book-stream-finish",
    ({
      acc,
      blockId,
      chatId,
    }: {
      acc: string;
      blockId: string;
      chatId: string;
    }) => {
      if (chatId) {
        const block: Block = editor.getBlock({
          id: blockId,
        }) as unknown as Block;
        if (block) {
          editor.updateBlock(blockId, {
            value: [
              {
                id: block?.value[0]?.id,
                type: block?.value[0]?.type,
                props: block?.value[0]?.props,
                children: [
                  {
                    text: acc,
                  },
                ],
              },
            ],
          });
          editor.applyChanges();
          editor.emit("change", editor.children);
          setEditorId(nanoid(7));

          setLoading(false);
        }
      }
    },
  );

  return (
    <div ref={selectionRef} className="flex h-full w-full">
      <YooptaEditor
        id={book.id}
        key={editorId}
        editor={editor}
        plugins={plugins}
        tools={TOOLS}
        marks={MARKS}
        selectionBoxRoot={selectionRef}
        autoFocus
        width={1200}
        value={blocks}
        placeholder={t.books.editor.commandsPlaceholder}
        className={styles.yoopta}
      />
    </div>
  );
};
