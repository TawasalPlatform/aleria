import * as actions from "@/app/(main)/actions";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ComponentType } from "react/ts5.0";

export type AvailableActions = keyof typeof actions;

export const Actions = (props: {
  content: string;
  name: AvailableActions | undefined;
  id?: string;
}) => {
  const { content, name, id } = props;

  if (!name) return null;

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
            <AccordionTrigger className="text-primary py-2 font-semibold">
              Used custom action
            </AccordionTrigger>
            <AccordionContent>
              <pre className="max-w-[550px] overflow-auto break-words">
                {JSON.stringify(props, null, 2)}
              </pre>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </>
    );
  }
};
