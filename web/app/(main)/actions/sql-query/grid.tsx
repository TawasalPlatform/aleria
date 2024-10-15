"use client";

import { useMemo, useState } from "react";

import { GridReadyEvent, StatusPanelDef } from "ag-grid-community";
import { LicenseManager } from "ag-grid-enterprise";

import { QueryStatusPanel } from "@/app/(main)/actions/sql-query/status-bar";

import { AgGridReact } from "ag-grid-react";

import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";
import { LoaderOrTitle } from "../loader-or-title";

LicenseManager.setLicenseKey(
  "Using_this_{AG_Charts_and_AG_Grid}_Enterprise_key_{AG-060128}_in_excess_of_the_licence_granted_is_not_permitted___Please_report_misuse_to_legal@ag-grid.com___For_help_with_changing_this_key_please_contact_info@ag-grid.com___{Aleria}_is_granted_a_{Single_Application}_Developer_License_for_the_application_{Aleria}_only_for_{1}_Front-End_JavaScript_developer___All_Front-End_JavaScript_developers_working_on_{Aleria}_need_to_be_licensed___{Aleria}_has_been_granted_a_Deployment_License_Add-on_for_{1}_Production_Environment___This_key_works_with_{AG_Charts_and_AG_Grid}_Enterprise_versions_released_before_{16_May_2025}____[v3]_[0102]_MTc0NzM1MDAwMDAwMA==8b92f4a8b5e225442dbbddbf26a8c76b",
);

type Result = {
  data: unknown[];
  error?: string;
  errorId?: "too_broad";
};

type Params = {
  query: string;
};

export const Grid = ({
  params,
  result,
}: {
  params: Params;
  result?: Result;
}) => {
  const [containerHeight, setContainerHeight] = useState<number>();
  const { query } = params;

  const statusBar = useMemo<{
    statusPanels: StatusPanelDef[];
  }>(() => {
    return {
      statusPanels: [
        {
          statusPanel: QueryStatusPanel,
          statusPanelParams: { query: query },
          align: "left",
        },
        { statusPanel: "agTotalAndFilteredRowCountComponent" },
        { statusPanel: "agTotalRowCountComponent" },
        { statusPanel: "agFilteredRowCountComponent" },
        { statusPanel: "agSelectedRowCountComponent" },
        { statusPanel: "agAggregationComponent" },
      ],
    };
  }, [query]);

  const onGridReady = (params: GridReadyEvent) => {
    const renderedRowCount = params.api.getDisplayedRowCount();

    if (renderedRowCount < 14) {
      setContainerHeight(280 + 30 * renderedRowCount);
    } else {
      setContainerHeight(800);
    }
  };

  if (result?.error) {
    const title =
      result?.errorId === "too_broad"
        ? "SQL query too broad, narrow request"
        : "SQL query returned error";

    return (
      <div>
        <p
          className={cn(
            "flex items-center text-lg font-semibold text-red-700",
            result?.errorId === "too_broad" && "text-orange-500",
          )}
        >
          <ChevronRight size={20} className="mr-1" /> {title}
        </p>
        <p className="text-muted-foreground/50 pl-6 text-xs">{params.query}</p>
      </div>
    );
  }

  const isLoading = !result;
  const loadingTitle = `Retrieving from database..`;
  const resultTitle = `Retrieved from database by SQL query`;

  return (
    <div className="flex w-full flex-col gap-3">
      {(result?.data[0] || isLoading) && (
        <LoaderOrTitle
          isLoading={isLoading}
          loadingTitle={loadingTitle}
          resultTitle={resultTitle}
        />
      )}
      {isLoading && (
        <p className="text-muted-foreground/50 pl-6 text-xs">{query}</p>
      )}

      {result?.data && result.data[0]! && (
        <div style={{ height: containerHeight, width: "100%" }}>
          <AgGridReact
            className="ag-theme-custom"
            rowData={result?.data}
            rowSelection="multiple"
            rowMultiSelectWithClick
            pagination
            enableCharts
            enableRangeSelection
            enableRangeHandle
            onGridReady={onGridReady}
            groupAllowUnbalanced
            statusBar={statusBar}
            reactiveCustomComponents
            autoGroupColumnDef={{ filter: "agGroupColumnFilter" }}
            rowGroupPanelShow="always"
            paginationPageSize={20}
            columnDefs={Object.keys(result.data[0]).map((key, index) => {
              if (index === 0) {
                return {
                  field: key,
                  headerName: key,
                  checkboxSelection: true,
                  enableRowGroup: true,
                  filter: "agMultiColumnFilter",
                  chartDataType: "category",
                  filterParams: {
                    applyMiniFilterWhileTyping: true,
                  },
                };
              } else {
                return {
                  field: key,
                  headerName: key,
                  enableRowGroup: true,
                  filter: "agMultiColumnFilter",
                  chartDataType: "series",
                  filterParams: {
                    applyMiniFilterWhileTyping: true,
                  },
                };
              }
            })}
          />
        </div>
      )}

      {!result?.data[0] && !isLoading && (
        <div>
          <p className="flex items-center text-lg font-semibold text-red-700">
            <ChevronRight size={20} className="mr-1" /> No data returned
          </p>
          <p className="text-muted-foreground/50 pl-6 text-xs">{query}</p>
        </div>
      )}
    </div>
  );
};
