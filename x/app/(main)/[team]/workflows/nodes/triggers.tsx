import { BaseNode } from "@/app/(main)/[team]/workflows/nodes/base-node";
import { icons } from "@/app/(main)/[team]/workflows/nodes/icons";
import { AutoTextarea } from "@/components/chat/auto-textarea";
import { cn } from "@/lib/utils";
import {
  TriggerNames,
  TriggerParams,
  UniqueTriggerSchemaKeys,
} from "@aleria/db";

import { triggersDef } from "@aleria/db/lib";
import { Slot } from "@radix-ui/react-slot";
import { Node, useReactFlow } from "@xyflow/react";
import { memo, NamedExoticComponent } from "react";

const triggerClassName =
  "bg-muted/50 relative flex flex-col justify-center rounded-xl py-1.5 w-56";

export const TriggerNode = ({
  name,
  schema,
}: {
  name: string;
  schema: Partial<TriggerParams>;
}) =>
  memo(function Node(props: Node<Partial<TriggerParams> & { name: string }>) {
    const { data, id } = props;
    const { updateNodeData } = useReactFlow();

    return (
      <>
        <BaseNode type="trigger" id={id}>
          <div className={cn(triggerClassName)}>
            <h2 className="flex w-full items-center gap-1.5 px-3 text-base">
              <Slot className="size-5 shrink-0">
                {icons[name as TriggerNames]}
              </Slot>
              <span className="font-semibold">{data?.name || name}</span>
            </h2>
          </div>
        </BaseNode>
        {Object.keys(schema).map((key) => {
          const schemaKey = key as UniqueTriggerSchemaKeys;
          return (
            <div
              key={schemaKey}
              className="mt-1 flex w-full flex-col justify-start gap-2"
            >
              <AutoTextarea
                required
                name={schemaKey}
                className="bg-muted w-full rounded-md text-xs font-normal focus-visible:ring-transparent md:min-h-[50px]"
                value={data?.[schemaKey]}
                onChange={(e) => updateNodeData(id, { prompt: e.target.value })}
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

export const triggers = {} as Record<
  TriggerNames,
  NamedExoticComponent<
    Node<
      Partial<TriggerParams> & {
        name: string;
      }
    >
  >
>;

for (const key of Object.keys(triggersDef) as TriggerNames[]) {
  triggers[key] = TriggerNode({
    name: key,
    schema: triggersDef[key].schema,
  });
}
