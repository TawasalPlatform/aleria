import * as components from "@/app/(main)/fluid";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SelectContext } from "@/lib/chat/select";
import { cn } from "@/lib/utils";
import { ChatKind } from "@aleria/db";
import { useContext } from "react";
import { ComponentType } from "react/ts5.0";

export function CustomAction({ title, props }: { title: string; props: any }) {
  return (
    <Accordion type="single" collapsible className="mb-2 max-w-[655px]">
      <AccordionItem value="item-1">
        <AccordionTrigger className="text-primary py-2 font-semibold">
          {title}
        </AccordionTrigger>
        <AccordionContent>
          <pre className="overflow-auto whitespace-pre-wrap break-words">
            {JSON.stringify(props, null, 2)}
          </pre>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

type ActionProps = {
  content: string;
  name: string;
  id?: string;
  userId?: string | null;
  chatId?: string | null;
  noContainer?: boolean;
  feed?: boolean | undefined;
  chatKind?: ChatKind | null;
};

export function Fluid(props: ActionProps) {
  const {
    content,
    name,
    id = "",
    userId,
    chatId,
    noContainer,
    feed,
    chatKind,
  } = props;
  const { isSelecting, toggleMsg, ids } = useContext(SelectContext);
  const isSelected = ids.includes(id);

  if (!name || name === "system") return null;
  if (name.includes("_summarized")) return null;
  if (name.includes("_archived")) return null;

  try {
    const json = JSON.parse(content);

    const { requestId } = json;
    const actions = components as Record<string, ComponentType<any>>;

    if (actions[name]) {
      const Render = actions[name] as ComponentType<any>;

      return (
        <div
          className={cn(
            isSelected &&
              "ring-primary bg-primary/10 w-max max-w-[96vw] rounded-3xl opacity-70 ring-2 md:max-w-[665px]",
          )}
          onClick={() => isSelecting && toggleMsg(id)}
        >
          <Render
            chatId={chatId}
            id={id}
            userId={userId}
            {...json}
            noContainer={noContainer}
            feed={feed}
            chatKind={chatKind}
            content={json}
          />
        </div>
      );
    }

    return null;
  } catch (e) {
    console.log(e);

    return <CustomAction title="error in parsing json" props={props} />;
  }
}
