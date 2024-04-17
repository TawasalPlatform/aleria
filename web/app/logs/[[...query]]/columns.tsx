import { Log } from "@/types/common";
import { createColumnHelper } from "@tanstack/react-table";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { formatInTimeZone } from "date-fns-tz";
import { KeyPopover } from "./KeyPopover";

const columnHelper = createColumnHelper<Log>();

export const columns = {
  id: columnHelper.display({
    id: "id",
    size: 100,
    cell: (props) => <pre>{props.row.original.id}</pre>,
  }),
  timestamp: columnHelper.display({
    id: "timestamp",
    size: 100,
    cell: (props) => <pre>{formatDate(props.row.original.timestamp)}</pre>,
  }),
  event: columnHelper.display({
    id: "event",
    size: 500,
    cell: (props) => (
      <pre className="text-wrap">
        {props.row.original.message
          ?.split("\n")
          .map((chunk: string, index: number) => (
            <div key={index}>{chunk}</div>
          ))}
      </pre>
    ),
  }),
  payload: columnHelper.display({
    id: "payload",
    size: 100,
    cell: (props) => {
      const log = props.row.original;
      const json = JSON.stringify(log.extra);
      return (
        !!log.extra && (
          <Accordion type="single" collapsible className="mb-2">
            <AccordionItem value="item-1" className="border-none">
              <AccordionTrigger className="py-2">
                <div className="text-left cursor-pointer hover:text-muted-foreground text-clip overflow-hidden">
                  {json.substring(0, 100)}
                  {json.length > 100 && "..."}
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <pre className="whitespace-pre-wrap overflow-x-auto">
                  <ColumnsPicker payload={log.extra} />
                </pre>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        )
      );
    },
  }),
  createColumn: (key: string) =>
    columnHelper.display({
      id: key,
      size: 100,
      cell: (props) => {
        const log = props.row.original;

        return <pre className="text-wrap">{pickDeepKey(log, key)}</pre>;
      },
    }),
};

const formatDate = (date: string) => {
  const d = new Date(date);
  // if today, show time, else show date
  const today = new Date();
  if (
    d.getDate() === today.getDate() &&
    d.getMonth() === today.getMonth() &&
    d.getFullYear() === today.getFullYear()
  ) {
    return formatInTimeZone(date, "utc", "HH:mm:ss.SSS", {});
  }
  return formatInTimeZone(date, "utc", "yyyy-MM-dd HH:mm:ss", {});
};

function pickDeepKey(log: Log, key: string): string {
  const keys = ["extra", ...key.split(".")];
  let value: object = log;
  for (let i = 0; i < keys.length; i++) {
    value = value[keys[i] as keyof object];
    if (value === undefined) {
      return "";
    }
  }
  if (value instanceof Object) {
    return JSON.stringify(value, null, 2);
  }
  return String(value);
}

const ColumnsPicker = ({ payload }: { payload: object }) => {
  const renderContent = (payload: unknown, parentKey: string) => {
    if (payload instanceof Object) {
      return (
        <div>
          {"{"}
          {Object.entries(payload).map(([key, value]) => (
            <div key={key} className="flex gap-2 pl-4">
              <div className="font-semibold">
                <KeyPopover columnKey={`${parentKey}${key}`}>
                  <pre className="cursor-pointer inline hover:text-foreground-muted">
                    {key}
                  </pre>
                </KeyPopover>
              </div>
              <div>:</div>

              <div>{renderContent(value, `${parentKey}${key}.`)}</div>
            </div>
          ))}
          {"}"}
        </div>
      );
    }
    if (["string", "number"].includes(typeof payload)) {
      return (
        <KeyPopover
          columnKey={parentKey.replace(/\.$/g, "")}
          value={`${payload}`}
        >
          <span className="cursor-pointer">{`${payload}`}</span>
        </KeyPopover>
      );
    }

    return JSON.stringify(payload);
  };
  return <div className="pl-4">{renderContent(payload, "")}</div>;
};
