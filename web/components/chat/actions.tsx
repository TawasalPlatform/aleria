import * as baseActions from "@/app/(main)/actions";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SelectContext } from "@/lib/chat/select";
import { cn } from "@/lib/utils";
import { CheckCircle2, Circle } from "lucide-react";
import { useContext } from "react";
import { ComponentType } from "react/ts5.0";

export function CustomAction({ title, props }: { title: string; props: any }) {
  return (
    <Accordion type="single" collapsible className="mb-2 max-w-[650px]">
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
};

export function Actions(props: ActionProps) {
  const { content, name, id = "", userId } = props;
  const { isSelecting, ids, selectAction } = useContext(SelectContext);
  const isSelected = ids.includes(id);

  if (!name || name === "system") return null;

  try {
    const json = JSON.parse(content);
    const { requestId } = json;
    const actions = baseActions as Record<string, ComponentType<any>>;

    if (actions[name]) {
      const Render = actions[name] as ComponentType<any>;

      return (
        <div
          className={cn("flex items-center")}
          onClick={() => {
            selectAction(id, requestId);
          }}
        >
          <Render {...json} id={id} userId={userId} />

          <div className={cn("align-end", !isSelecting && "hidden")}>
            {isSelected ? (
              <CheckCircle2
                size={20}
                className="text-background fill-primary"
              />
            ) : (
              <Circle size={20} className="text-primary hover:fill-primary" />
            )}
          </div>
        </div>
      );
    }

    return null;
  } catch (e) {
    console.log(e);

    return <CustomAction title="custom action" props={props} />;
  }
}
