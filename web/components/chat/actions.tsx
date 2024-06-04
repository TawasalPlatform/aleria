import * as actions from "@/app/(main)/actions";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Loader2 } from "lucide-react";
import { ComponentType } from "react/ts5.0";

export type AvailableActions = keyof typeof availableActions;

export const availableActions = {
  action_request_fulfilled: () => <></>,
  action_request: () => (
    <p className="flex gap-1 text-muted-foreground items-center animate-pulse align-middle text-lg">
      <Loader2 size={20} className="animate-spin" />
      Thinking…
    </p>
  ),
};

export const Actions = (props: {
  content: string;
  name: AvailableActions | undefined;
  id?: string;
}) => {
  const { content, name, id } = props;
  if (!name) {
    return null;
  }

  if (name === "action_request" || name === "action_request_fulfilled") {
    const Render = availableActions[name];

    return <Render />;
  }

  try {
    const json = JSON.parse(content);

    if (actions[name]) {
      const Render = actions[name] as ComponentType<any>;

      return <Render {...json} id={id} />;
    }

    return null;
  } catch (e) {
    return (
      <>
        <Accordion type="single" collapsible className="mb-2">
          <AccordionItem value="item-1">
            <AccordionTrigger className="text-primary font-semibold py-2">
              Used custom action
            </AccordionTrigger>
            <AccordionContent>
              <pre className="break-words max-w-[550px] overflow-auto">
                {JSON.stringify(props, null, 2)}
              </pre>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </>
    );
  }
};
