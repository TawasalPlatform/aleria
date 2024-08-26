"use client";

import { AgGridReact } from "ag-grid-react";

import "ag-grid-enterprise";
import { ColDef, LicenseManager, ValueGetterParams } from "ag-grid-enterprise";

import { Log } from "@/types/common";
import { formatDistanceToNowStrict, parse } from "date-fns";

LicenseManager.setLicenseKey(
  "Using_this_{AG_Charts_and_AG_Grid}_Enterprise_key_{AG-060128}_in_excess_of_the_licence_granted_is_not_permitted___Please_report_misuse_to_legal@ag-grid.com___For_help_with_changing_this_key_please_contact_info@ag-grid.com___{Aleria}_is_granted_a_{Single_Application}_Developer_License_for_the_application_{Aleria}_only_for_{1}_Front-End_JavaScript_developer___All_Front-End_JavaScript_developers_working_on_{Aleria}_need_to_be_licensed___{Aleria}_has_been_granted_a_Deployment_License_Add-on_for_{1}_Production_Environment___This_key_works_with_{AG_Charts_and_AG_Grid}_Enterprise_versions_released_before_{16_May_2025}____[v3]_[0102]_MTc0NzM1MDAwMDAwMA==8b92f4a8b5e225442dbbddbf26a8c76b",
);

const colDefs = [
  {
    field: "timestamp",
    headerName: "timestamp",
    initialWidth: 150,
    enableRowGroup: true,
    cellRenderer: ({ value }: { value: string }) => {
      try {
        const local = parse(value, "yyyy-MM-dd HH:mm:ss", new Date());
        const utc = new Date(
          local.getTime() - local.getTimezoneOffset() * 60000,
        );

        const diff = formatDistanceToNowStrict(utc);

        return <span>{diff}</span>;
      } catch (e) {
        return null;
      }
    },
  },
  {
    field: "id",
    headerName: "id",
    initialWidth: 50,
    // cellRenderer: ({ value }) => value,
  },
  {
    field: "domain",
    headerName: "domain",
    initialWidth: 50,
    enableRowGroup: true,
    filter: "agMultiColumnFilter",
    // cellRenderer: ({ value }) => value,
  },
  {
    headerName: "message",
    enableRowGroup: true,
    valueGetter: (params: ValueGetterParams) => {
      return params.data?.message;
    },
  },
  {
    headerName: "user",
    enableRowGroup: true,
    valueGetter: (params: ValueGetterParams) => {
      return params.data?.extra?.user?.email || params.data?.extra?.user?.id;
    },
    // cellRenderer: ({ value }) => value,
  },
  {
    headerName: "args",
    // onCellClicked
    valueGetter: (params: ValueGetterParams) => {
      const { args } = params.data?.extra || {};

      return JSON.stringify(args);
    },
    cellRenderer: ({ value }: { value: string }) => (
      <pre className="text-muted-foreground">{value}</pre>
    ),
  },
] as ColDef[];

// const classesByLevel = {
//   error: "bg-red-500/20",
//   warning: "bg-orange-500/20",
//   debug: "bg-blue-500/20",
// };

// function getRowClass(params) {
//   console.log({ params });

//   const { level } = params.data?.extra || {};

//   return classesByLevel[level] || "";
// }

export function LogsTable({ rows }: { rows: Log[] }) {
  return (
    <div className="flex h-full w-full">
      <AgGridReact
        className="ag-theme-custom w-full"
        rowData={rows}
        columnDefs={colDefs as any[]}
        autoSizeStrategy={{
          type: "fitCellContents",
        }}
        // rowClass=""
        // getRowClass={getRowClass}
        groupAllowUnbalanced
        rowGroupPanelShow="always"
        rowSelection="multiple"
        rowMultiSelectWithClick
        enableRangeSelection
        enableRangeHandle
        reactiveCustomComponents
        autoGroupColumnDef={{ filter: "agGroupColumnFilter" }}
      />
    </div>
  );
}
