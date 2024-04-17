"use client";
import LogsCleanup from "@/app/logs/[[...query]]/CleanupListener";
import LogsQueryInput from "@/app/logs/[[...query]]/QueryInput";
import { TableCell, TableRow } from "@/components/ui/table";
import { Log } from "@/types/common";
import { Loader2 } from "lucide-react";
import Link from "next/link";
// import LogsRealtimeListener from "./effects/RealtimeListener";

import LoadingListener from "@/app/logs/[[...query]]/LoadingListener";
import NewListener from "@/app/logs/[[...query]]/NewListener";
import LogsTimePicker from "@/app/logs/[[...query]]/TimePicker";
import { defaultPageLimit } from "@/app/logs/utils/paging";
import { Menubar, MenubarMenu, MenubarTrigger } from "@/components/ui/menubar";
import { useMemo } from "react";
import LogsColumnsPicker from "./ColumnsPicker";
import ResizeableAndDraggableTable from "./ResizeableTable";
import { columns } from "./columns";

export function LogsList(props: {
  // graph?: any;
  logs: Log[];
  columns: string[];
}) {
  const mappedColumns = useMemo(() => {
    return [
      columns.id,
      columns.timestamp,
      columns.event,
      ...props.columns.map(columns.createColumn),
      columns.payload,
    ];
  }, [props.columns]);

  return (
    <div className="flex flex-col max-h-[100vh] overflow-hidden">
      <div className="flex flex-col p-4 gap-4">
        <Menubar defaultValue="logs">
          <MenubarMenu>
            <MenubarTrigger asChild>
              <Link href="/">Aleria</Link>
            </MenubarTrigger>
          </MenubarMenu>
          <MenubarMenu value="logs">
            <MenubarTrigger>Logs</MenubarTrigger>
          </MenubarMenu>
        </Menubar>
        {/* <LogsGraph graph={props.graph} /> */}
        <div className="flex gap-1">
          <LogsCleanup />
          <LogsQueryInput />
          <LogsTimePicker />
          <LogsColumnsPicker />
        </div>
      </div>
      <ResizeableAndDraggableTable
        className="max-w-full border-collapse"
        columns={mappedColumns}
        data={props.logs}
        header={
          <TableRow className="">
            <TableCell
              className="p-0 border-t"
              colSpan={mappedColumns.length + 1}
            >
              <NewListener>
                {props.logs.length != 0
                  ? "👉🏻 fetch new logs 👈🏻"
                  : "👉🏻 refresh maybe? 👈🏻"}
              </NewListener>
            </TableCell>
          </TableRow>
        }
        footer={
          props.logs.length != 0 &&
          props.logs.length >= defaultPageLimit && (
            <TableRow>
              <TableCell className="p-0" colSpan={mappedColumns.length + 1}>
                <div className="w-screen text-center flex gap-2 p-2 justify-center sticky left-0 right-0">
                  <LoadingListener
                    lastItem={`${props.logs.toReversed()[0]?.id ?? ""}`}
                  />
                  Loading older logs...
                </div>
              </TableCell>
            </TableRow>
          )
        }
        empty={
          <TableRow>
            <TableCell className="p-0" colSpan={mappedColumns.length + 1}>
              <div className="w-screen flex justify-center p-4">
                <Loader2 className="animate-spin" /> Waiting for logs...
              </div>
            </TableCell>
          </TableRow>
        }
      />
    </div>
  );
}
