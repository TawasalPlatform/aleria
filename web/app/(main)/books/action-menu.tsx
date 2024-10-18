import { useTranslations } from "@/i18n/provider";
import { useModel } from "@/lib/model-context";
import { useSocket } from "@/lib/socket/client";
import type { ActionMenuRenderProps } from "@yoopta/action-menu-list";
import {
  findPluginBlockBySelectionPath,
  useYooptaEditor,
} from "@yoopta/editor";
import { markdown } from "@yoopta/exports";
import {
  Cog,
  Heading1,
  Heading2,
  Heading3,
  Image,
  Link,
  List,
  ListOrdered,
  ListTodo,
  ListTree,
  PencilLine,
  Pilcrow,
  Quote,
} from "lucide-react";

const VOID_PLUGINS = ["Video", "Image", "File", "Embed"];

export const CustomActionList = (props: ActionMenuRenderProps) => {
  const t = useTranslations();
  const { empty, getItemProps, actions, getRootProps } = props;
  const { socket } = useSocket();
  const { model } = useModel();

  const editor = useYooptaEditor();

  const groups = {
    media: actions.filter((item) => VOID_PLUGINS.includes(item.type)),
    texts: actions.filter((item) => !VOID_PLUGINS.includes(item.type)),
  };

  type CommandType =
    | "Paragraph"
    | "Accordion"
    | "HeadingOne"
    | "HeadingTwo"
    | "HeadingThree"
    | "Blockquote"
    | "Callout"
    | "NumberedList"
    | "BulletedList"
    | "TodoList"
    | "Link"
    | "Image";

  const icons: Record<CommandType, JSX.Element> = {
    Paragraph: <Pilcrow size={18} className="sensitive-icon" />,
    Accordion: <ListTree size={18} className="sensitive-icon" />,
    HeadingOne: <Heading1 size={18} className="sensitive-icon" />,
    HeadingTwo: <Heading2 size={18} className="sensitive-icon" />,
    HeadingThree: <Heading3 size={18} className="sensitive-icon" />,
    Blockquote: <Quote size={18} className="sensitive-icon" />,
    Callout: <PencilLine size={18} className="sensitive-icon" />,
    NumberedList: <ListOrdered size={18} className="sensitive-icon" />,
    BulletedList: <List size={18} className="sensitive-icon" />,
    TodoList: <ListTodo size={18} className="sensitive-icon" />,
    Link: <Link size={18} className="sensitive-icon" />,
    Image: <Image size={18} className="sensitive-icon" />,
  };

  return (
    <div
      {...getRootProps()}
      className="bg-background relative bottom-1 left-0 z-[10] flex flex-col items-center rounded opacity-100"
    >
      <div className="relative flex h-full max-h-[40vh] w-[324px] min-w-[180px] max-w-[calc(100vw_-_24px)] flex-col overflow-scroll overflow-y-auto">
        <div className="mt-1.5 py-1.5">
          <div className="text-foreground mb-2 flex px-3.5 text-start text-xs font-medium">
            Aleria
          </div>
          <button
            type="button"
            className="hover:bg-muted-foreground/10 flex min-h-[45px] w-[calc(100%_-_8px)] w-full cursor-pointer items-center rounded-[3px] py-1 text-sm"
            onClick={async () => {
              socket?.emit("generate_book_block", {
                chatId: editor.id,
                block: findPluginBlockBySelectionPath(
                  editor,
                ) as unknown as string,
                content: markdown.serialize(editor, editor.getEditorValue()),
                model,
              });
            }}
          >
            <div className="me-1 ms-2.5 mt-px">
              <Cog size={16} />
            </div>
            <div className="me-3; ms-1.5 flex-auto text-start">
              <div className="overflow-hidden whitespace-nowrap font-medium">
                {t.books.editor.generate}
              </div>
              <div className="text-foreground mt-0.5 flex items-center overflow-hidden whitespace-nowrap text-xs">
                {t.books.editor.generateContentWithAleria}
              </div>
            </div>
          </button>
        </div>
        {groups.texts.length > 0 && (
          <div className="mt-1.5 py-1.5">
            <div className="text-foreground mb-2 flex px-3.5 text-start text-xs font-medium">
              {t.books.editor.textNodes}
            </div>
            {groups.texts.map((item) => {
              return (
                <button
                  key={item.type}
                  type="button"
                  className="hover:bg-muted-foreground/10 flex min-h-[45px] w-[calc(100%_-_8px)] w-full cursor-pointer items-center rounded-[3px] py-1 text-sm"
                  {...getItemProps(item.type)}
                >
                  <div className="me-1 ms-2.5 mt-px">
                    {icons[item.type as CommandType]}
                  </div>
                  <div className="me-3; ms-1.5 flex-auto text-start">
                    <div className="overflow-hidden whitespace-nowrap font-medium">
                      {t.books.editor[item.type as CommandType]?.title ??
                        item.title}
                    </div>
                    <div className="text-foreground mt-0.5 flex items-center overflow-hidden whitespace-nowrap text-xs">
                      {t.books.editor[item.type as CommandType]?.description ??
                        item.description}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
        {groups.media.length > 0 && (
          <div className="mt-1.5 py-1.5">
            <div className="text-foreground px-3.5; mb-2 flex text-start text-xs font-medium">
              {t.books.editor.media}
            </div>

            {groups.media.map((item) => {
              return (
                <button
                  key={item.type}
                  type="button"
                  className="hover:bg-muted-foreground/10] flex min-h-[45px] w-[calc(100%_-_8px)] w-full cursor-pointer items-center rounded-[3p] py-1 text-sm"
                  {...getItemProps(item.type)}
                >
                  <div className="me-1 ms-2.5 mt-px">
                    {icons[item.type as CommandType]}
                  </div>
                  <div className="me-3; ms-1.5 min-w-0 flex-auto text-start">
                    <div className="overflow-hidden whitespace-nowrap font-medium">
                      {t.books.editor[item.type as CommandType]?.title ??
                        item.title}
                    </div>
                    <div className="text-foreground mt-0.5 flex items-center overflow-hidden whitespace-nowrap text-xs">
                      {t.books.editor[item.type as CommandType]?.description ??
                        item.description}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
        {empty && (
          <button
            type="button"
            className="cursor-pointeritems-center hover:bg-muted-foreground/10 flex min-h-[45px] w-[calc(100%_-_8px)] w-full rounded-[3px] py-1 text-sm"
            disabled
          >
            <div className="me-3 ms-1.5 min-w-0 flex-auto text-start">
              <div className="overflow-hidden whitespace-nowrap font-medium">
                {t.books.editor.notFound}
              </div>
            </div>
          </button>
        )}
      </div>
    </div>
  );
};
