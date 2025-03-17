import { BaseNode } from "@/app/(main)/[team]/workflows/nodes/base-node";
import { icons } from "@/app/(main)/[team]/workflows/nodes/icons";
import { AutoTextarea } from "@/components/chat/auto-textarea";
import { cn } from "@/lib/utils";
import { ActionNames, ActionParams, UniqueActionSchemaKeys } from "@aleria/db";
import { actionsDef } from "@aleria/db/lib";
import { Slot } from "@radix-ui/react-slot";
import { Node, useReactFlow } from "@xyflow/react";
import { memo, NamedExoticComponent } from "react";

const actionClassName =
  "bg-muted/60 ring-muted/50 relative flex flex-col justify-center rounded-xl py-1.5 w-56 ring ring-inset";

export const ActionNode = ({
  name,
  schema,
}: {
  name: string;
  schema: Partial<ActionParams>;
}) =>
  memo(function Node(
    props: Node<Partial<ActionParams> & { name: string; instructions: string }>,
  ) {
    const { data, id, selected } = props;

    const { updateNodeData } = useReactFlow();

    return (
      <>
        <BaseNode type="action" id={id}>
          <div className={cn(actionClassName)}>
            <h2 className="flex w-full items-center gap-1.5 px-3 text-base">
              <Slot className="size-5 shrink-0">
                {icons[name as ActionNames]}
              </Slot>
              <input
                onChange={(e) => updateNodeData(id, { name: e.target.value })}
                className="font-semibold ring-0 focus:outline-none focus:ring-0 focus-visible:ring-0 focus-visible:ring-transparent focus-visible:ring-offset-0"
                defaultValue={data?.name || name}
              />
            </h2>
          </div>
        </BaseNode>

        {Object.keys(schema).map((key) => {
          const schemaKey = key as UniqueActionSchemaKeys;
          return (
            <div
              key={schemaKey}
              className="relative mt-1 flex w-full flex-col justify-start gap-2"
            >
              <AutoTextarea
                required
                name={schemaKey}
                className="bg-muted w-full rounded-md text-xs font-normal focus-visible:ring-transparent md:min-h-[50px]"
                value={data?.[schemaKey]}
                onChange={(e) => updateNodeData(id, { [key]: e.target.value })}
                placeholder={schemaKey}
                rows={3}
                rowLimit={10}
              />
            </div>
          );
        })}
      </>
    );
  });

export const actions = {} as Record<
  ActionNames,
  NamedExoticComponent<
    Node<
      Partial<ActionParams> & {
        name: string;
        instructions: string;
      }
    >
  >
>;

for (const key of Object.keys(actionsDef) as ActionNames[]) {
  actions[key] = ActionNode({
    schema: actionsDef[key].schema,
    name: key,
  });
}
