"use client";

import sqlFormatter from "@sqltools/formatter";
import { useMemo, useState } from "react";

import {
  AllCommunityModule,
  GridReadyEvent,
  ModuleRegistry,
  provideGlobalGridOptions,
  StatusPanelDef,
} from "ag-grid-community";
import { LicenseManager } from "ag-grid-enterprise";
import { AgGridReact } from "ag-grid-react";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { ChevronRight, InfoIcon, TableIcon } from "lucide-react";
import { LoaderOrTitle } from "./loader-or-title";

// Register all community features
ModuleRegistry.registerModules([AllCommunityModule]);

// Mark all grids as using legacy themes
provideGlobalGridOptions({ theme: "legacy" });

export const QueryStatusPanel = ({ query }: { query: string }) => {
  return (
    <div className="flex h-full flex-col justify-center">
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <p
              className="text-muted-foreground/50 cursor-pointer text-xs"
              onClick={() => {
                navigator.clipboard.writeText(query);
              }}
            >
              {query?.slice(0, 150)}
            </p>
          </TooltipTrigger>
          <TooltipContent>{query}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
};

LicenseManager.setLicenseKey(
  "Using_this_{AG_Charts_and_AG_Grid}_Enterprise_key_{AG-060128}_in_excess_of_the_licence_granted_is_not_permitted___Please_report_misuse_to_legal@ag-grid.com___For_help_with_changing_this_key_please_contact_info@ag-grid.com___{Aleria}_is_granted_a_{Single_Application}_Developer_License_for_the_application_{Aleria}_only_for_{1}_Front-End_JavaScript_developer___All_Front-End_JavaScript_developers_working_on_{Aleria}_need_to_be_licensed___{Aleria}_has_been_granted_a_Deployment_License_Add-on_for_{1}_Production_Environment___This_key_works_with_{AG_Charts_and_AG_Grid}_Enterprise_versions_released_before_{16_May_2025}____[v3]_[0102]_MTc0NzM1MDAwMDAwMA==8b92f4a8b5e225442dbbddbf26a8c76b",
);

type Result = unknown[];

type Params = {
  query: string;
};

export const sql_query = ({
  content: { params, error, result },
}: {
  content: {
    params: Params;
    error?: string;
    result?: Result;
  };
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

  if (error) {
    const title =
      error.includes("overbroadly") && "SQL query too broad, narrow request";

    return (
      <div>
        <p
          className={cn(
            "flex items-center text-lg font-semibold text-red-700",
            error.includes("overbroadly") && "text-orange-500",
          )}
        >
          <ChevronRight size={20} className="mr-1" />{" "}
          {title || "error in query, let's fix"}
        </p>
        <p className="text-muted-foreground/50 pl-6 text-xs">{params.query}</p>
      </div>
    );
  }

  const isLoading = !result;
  const loadingTitle = `retrieving from tables..`;
  const resultTitle = (
    <Tooltip>
      retrieved from tables
      <TooltipTrigger asChild>
        <InfoIcon
          size={20}
          className="text-muted-foreground/50 hover:text-primary ml-1"
        />
      </TooltipTrigger>
      <TooltipContent
        className="max-w-[48rem] overflow-scroll font-mono text-lg"
        align="start"
        side="bottom"
      >
        {sqlFormatter.format(params.query)}
      </TooltipContent>
    </Tooltip>
  );

  return (
    <div className="flex w-full flex-col gap-3">
      {result && (result[0] || isLoading) && (
        <LoaderOrTitle
          isLoading={isLoading}
          loadingTitle={loadingTitle}
          resultTitle={resultTitle}
          resultIcon={TableIcon}
        />
      )}

      {isLoading && (
        <p className="text-muted-foreground/50 pl-6 text-xs">{query}</p>
      )}

      {result && result[0]! && (
        <div style={{ height: containerHeight, width: "100%" }}>
          <AgGridReact
            className="ag-theme-custom"
            rowData={result}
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
            columnDefs={Object.keys(result[0]).map((key, index) => {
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

      {result && !result[0] && !isLoading && (
        <div>
          <p className="flex items-center text-lg font-semibold text-red-700">
            <ChevronRight size={20} className="mr-1" /> no data returned
          </p>
          <p className="text-muted-foreground/50 pl-6 text-xs">{query}</p>
        </div>
      )}
    </div>
  );
};
