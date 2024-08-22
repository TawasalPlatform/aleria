import { useSocket } from "@/lib/socket/client";
import {
  autoUpdate,
  flip,
  FloatingPortal,
  inline,
  offset,
  shift,
  useFloating,
} from "@floating-ui/react";
import { buildActionMenuRenderProps } from "@yoopta/action-menu-list";
import {
  findPluginBlockBySelectionPath,
  useYooptaEditor,
  useYooptaTools,
} from "@yoopta/editor";
import { markdown } from "@yoopta/exports";
import { ToolbarRenderProps } from "@yoopta/toolbar";
import { ChevronDownIcon, CodeIcon } from "lucide-react";
import { useState } from "react";

const DEFAULT_MODALS = { link: false, highlight: false, actionMenu: false };
type ModalsState = typeof DEFAULT_MODALS;

export const CustomToolBar = ({ props }: { props: ToolbarRenderProps }) => {
  const { socket } = useSocket();

  const [modals, setModals] = useState<ModalsState>({
    link: false,
    highlight: false,
    actionMenu: false,
  });

  const { refs: actionMenuRefs } = useFloating({
    placement: "bottom-start",
    open: modals.actionMenu,
    onOpenChange: (open) => onChangeModal("actionMenu", open),
    middleware: [inline(), flip(), shift(), offset(10)],
    whileElementsMounted: autoUpdate,
  });

  const onChangeModal = (modal: keyof ModalsState, value: boolean) => {
    setModals(() => ({ ...DEFAULT_MODALS, [modal]: value }));
  };

  const editor = useYooptaEditor();
  const tools = useYooptaTools();

  const blockLabel =
    props?.activeBlock?.options?.display?.title ||
    props?.activeBlock?.type ||
    "";
  const ActionMenu = tools.ActionMenu;

  const onCloseActionMenu = () => onChangeModal("actionMenu", false);
  const chatId = editor.id;

  const actionMenuRenderProps = buildActionMenuRenderProps({
    editor,
    onClose: onCloseActionMenu,
    view: "small",
    mode: "toggle",
  });

  return (
    <div>
      <div className="bg-background pointer-events-auto inline-flex h-8 items-stretch overflow-hidden rounded-[5px] !border text-sm">
        <div className="mr-px flex cursor-pointer select-none items-center whitespace-nowrap p-0 transition-[background] duration-[20ms] ease-[ease-in]">
          <button
            type="button"
            className="text-foreground hover:bg-muted-foreground/10 flex h-full cursor-pointer items-center bg-inherit px-2"
            onClick={async () => {
              socket?.emit("generate_book_block", {
                chatId,
                block: findPluginBlockBySelectionPath(
                  editor,
                ) as unknown as string,
                content: markdown.serialize(editor, editor.getEditorValue()),
              });
            }}
          >
            <span className="text-primary font-semibold">Generate</span>
          </button>
        </div>
        <div className="mr-px flex cursor-pointer select-none items-center whitespace-nowrap p-0 transition-[background] delay-[0s] duration-[20ms] ease-[ease-in]">
          <button
            type="button"
            className="text-foreground hover:bg-muted-foreground/10 flex h-full cursor-pointer items-center bg-inherit px-2"
            ref={actionMenuRefs.setReference}
            onClick={() => onChangeModal("actionMenu", !modals.actionMenu)}
          >
            <span className="items-center; flex">
              {blockLabel} <ChevronDownIcon size={12} strokeWidth={2} />
            </span>
            {modals.actionMenu && !!ActionMenu && (
              <FloatingPortal
                id="yoo-custom-toolbar-action-menu-list-portal"
                root={document.getElementById("yoopta-editor")}
              >
                <div
                  ref={actionMenuRefs.setFloating}
                  onClick={(e) => e.stopPropagation()}
                >
                  <ActionMenu {...actionMenuRenderProps} />
                </div>
              </FloatingPortal>
            )}
          </button>
        </div>
        <div className="inline-flex h-8 items-stretch overflow-hidden rounded-[5px] text-sm">
          <button
            type="button"
            onClick={() => editor.formats.bold.toggle()}
            className="text-foreground hover:bg-muted-foreground/10 flex h-full cursor-pointer items-center bg-inherit px-2"
          >
            <span className="font-semibold;">B</span>
          </button>
          <button
            type="button"
            onClick={() => editor.formats.italic.toggle()}
            className="text-foreground hover:bg-muted-foreground/10 flex h-full cursor-pointer items-center bg-inherit px-2"
          >
            <span className="italic">i</span>
          </button>
          <button
            type="button"
            onClick={() => editor.formats.underline.toggle()}
            className="text-foreground hover:bg-muted-foreground/10 flex h-full cursor-pointer items-center bg-inherit px-2"
          >
            <span className="underline">U</span>
          </button>
          <button
            type="button"
            onClick={() => editor.formats.strike.toggle()}
            className="text-foreground hover:bg-muted-foreground/10 flex h-full cursor-pointer items-center bg-inherit px-2"
          >
            <span className="line-through">S</span>
          </button>
          <button
            type="button"
            onClick={() => editor.formats.code.toggle()}
            className="text-foreground hover:bg-muted-foreground/10 flex h-full cursor-pointer items-center bg-inherit px-2"
          >
            <span>
              <CodeIcon size={15} strokeWidth={1.5} />
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
