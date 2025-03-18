"use client";

import { useEffect, useRef, useState } from "react";

import { updateDoc } from "@/app/(main)/docx/[id]/actions";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { useSocket } from "@/lib/socket/client";
import { EditorProvider, useCurrentEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { debounce } from "lodash";
import { Markdown } from "tiptap-markdown";

import { Button } from "@/components/ui/button";
import { Update } from "@aleria/db";
import { Download, FileIcon, Redo2Icon, Undo2Icon } from "lucide-react";
import { parse } from "partial-json";

import { saveAs } from "file-saver";
import docx from "remark-docx";
import markdown from "remark-parse";
import { unified } from "unified";

import remarkGfm from "remark-gfm";
const extensions = [Markdown, StarterKit];

async function saveMdAsDocx(md: string, name: string) {
  const processor = unified()
    .use(markdown)
    .use(remarkGfm)
    .use(docx, { output: "blob" });

  const doc = await processor.process(md);
  const blob = (await doc.result) as Blob;
  saveAs(blob, `${name}.docx`);
}

function parseFunctionCall(input: string): any {
  const regex = /<functioncall>/;
  if (!regex.test(input)) {
    return;
  }

  const cleaned = input
    .split("\n")
    .map((line) =>
      line
        .replace(/^.*<functioncall>\s*/, "")
        .replace(/<\/functioncall>.*$/, "")
        .trim(),
    )
    .join("")
    .replace(/<\/?functioncall>/g, "")
    .trim();

  try {
    return cleaned && parse(cleaned);
  } catch (e) {
    console.log(e);
  }
}

const MenuBar = ({ docId }: { docId: string }) => {
  const { editor } = useCurrentEditor();
  const [isStreaming, setStreaming] = useState(false);

  const copy = useRef<string>("");

  const { socket } = useSocket();

  useEffect(() => {
    if (!editor || !socket) {
      return;
    }

    socket.on("message_stream-started", ({ chatId }) => {
      if (chatId === docId) {
        copy.current = editor.storage.markdown.getMarkdown();
      }
    });

    socket.on("message_stream-chunk", ({ acc, chatId }) => {
      if (chatId === docId) {
        setStreaming(true);

        const call = parseFunctionCall(acc) as {
          name: "update";
          params: { updates: Update[] };
        };

        if (call?.params?.updates?.length) {
          const updates = call?.params?.updates;

          updates.forEach((update, i) => {
            if (update.replacement) {
              const flags = update.multiple ? "g" : "";

              const edited = copy.current.replace(
                new RegExp(update.pattern, flags),
                update.replacement,
              );

              console.log({ update, edited, copy });

              editor.commands.setContent(edited);
            }
          });
        }
      }
    });

    socket.on("message_stream-finish", async ({ chatId }) => {
      if (chatId === docId) {
        setStreaming(false);
        await updateDoc({
          docId,
          content: editor.storage.markdown.getMarkdown(),
        });
      }
    });

    const debouncedSave = debounce(async () => {
      await updateDoc({
        docId,
        content: editor.storage.markdown.getMarkdown(),
      });
    }, 500);

    editor.on("transaction", debouncedSave);

    return () => {
      debouncedSave.cancel();
      editor.off("transaction");
    };
  }, [editor, socket]);

  if (!editor) {
    return null;
  }

  return (
    <div className="control-group">
      <div className="flex gap-1">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().undo().run()}
        >
          <Undo2Icon size={18} />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().redo().run()}
        >
          <Redo2Icon size={18} />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button className="mb-2 gap-1" variant="outline">
              <Download size={18} /> export as
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem
              onClick={() =>
                saveMdAsDocx(editor.storage.markdown.getMarkdown(), "new")
              }
            >
              <FileIcon size={18} className="mr-1" /> docx
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
};

export const Editor = ({
  content,
  docId,
}: {
  content: string;
  docId: string;
}) => {
  return (
    <EditorProvider
      slotBefore={<MenuBar docId={docId} />}
      extensions={extensions}
      content={content}
      autofocus
      editorProps={{
        attributes: {
          class:
            "prose animate-fadeIn dark:prose-invert prose-sm sm:prose-base lg:prose-lg m-5 focus:outline-none",
        },
      }}
    />
  );
};
