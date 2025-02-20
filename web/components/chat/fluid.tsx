import * as components from "@/app/(main)/fluid";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SelectContext } from "@/lib/chat/select";
import { useSettings } from "@/lib/settings-provider";
import { cn } from "@/lib/utils";
import { ChatKind } from "@aleria/db";
import { useContext, useEffect, useRef } from "react";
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

  const { ds, setSelecting, ids, setIds } = useContext(SelectContext);
  const { plan: subscription } = useSettings();
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current as unknown as HTMLElement;
    if (!element || !ds) return;

    ds.addSelectables(element);
  }, [ds, ref]);

  useEffect(() => {
    if (!ds) return;

    const subscriber = ds.subscribe("DS:end", ({ items }) => {
      const ids = items.map((item) => item.id);

      setIds(ids);
      setSelecting(true);
    });

    return () => ds.unsubscribe("DS:end", undefined, subscriber!);
  }, [ds, id, content, setIds, setSelecting]);

  const isSelected = ids.includes(id);

  if (!name || name === "system") return null;
  if (name.includes("_summarized")) return null;
  if (name.includes("_archived")) return null;
  if (name.includes("request_reflection")) return null;

  try {
    const json = JSON.parse(content);
    const actions = components as Record<string, ComponentType<any>>;

    if (actions[name]) {
      const Render = actions[name] as ComponentType<any>;

      return (
        <div
          ref={ref}
          id={id}
          className={cn(
            "animate-in sm:-ml-3",
            isSelected &&
              "ds-selected ring-primary bg-primary/10 w-fit rounded-3xl opacity-70 ring-2",
          )}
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
            subscription={subscription}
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
