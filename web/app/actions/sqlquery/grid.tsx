import { QueryStatusPanel } from "@/app/actions/sqlquery/status-bar";
import "@/app/globals.css";
import "ag-grid-charts-enterprise";
import { LicenseManager } from "ag-grid-charts-enterprise";
import { GridReadyEvent, SideBarDef, StatusPanelDef } from "ag-grid-community";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";
import "ag-grid-enterprise";
import { AgGridReact } from "ag-grid-react";
import { ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import "../theme.css";

LicenseManager.setLicenseKey(
  "Using_this_{AG_Charts_and_AG_Grid}_Enterprise_key_{AG-060128}_in_excess_of_the_licence_granted_is_not_permitted___Please_report_misuse_to_legal@ag-grid.com___For_help_with_changing_this_key_please_contact_info@ag-grid.com___{Aleria}_is_granted_a_{Single_Application}_Developer_License_for_the_application_{Aleria}_only_for_{1}_Front-End_JavaScript_developer___All_Front-End_JavaScript_developers_working_on_{Aleria}_need_to_be_licensed___{Aleria}_has_been_granted_a_Deployment_License_Add-on_for_{1}_Production_Environment___This_key_works_with_{AG_Charts_and_AG_Grid}_Enterprise_versions_released_before_{16_May_2025}____[v3]_[0102]_MTc0NzM1MDAwMDAwMA==8b92f4a8b5e225442dbbddbf26a8c76b",
);

export const prompt = `Request to docs in database:
    \`– {function_name:"get_with_params",params:{url:'${process.env.NEXT_PUBLIC_URL}/api/sql', query: "sql query"}}\`
`;

export const Grid = ({
  data,
  query,
}: {
  data: any[] | undefined;
  query: string | undefined;
}) => {
  const [containerHeight, setContainerHeight] = useState<number>();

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
  }, []);

  const onGridReady = (params: GridReadyEvent) => {
    const renderedRowCount = params.api.getDisplayedRowCount();
    if (renderedRowCount < 14) {
      setContainerHeight(180 + 30 * renderedRowCount);
    } else {
      setContainerHeight(600);
    }
  };

  const sideBar: SideBarDef = useMemo(() => {
    return {
      toolPanels: [
        {
          id: "columns",
          labelDefault: "Columns",
          labelKey: "columns",
          iconKey: "columns",
          toolPanel: "agColumnsToolPanel",
          minWidth: 225,
          maxWidth: 225,
          width: 225,
        },
        {
          id: "filters",
          labelDefault: "Filters",
          labelKey: "filters",
          iconKey: "filter",
          toolPanel: "agFiltersToolPanel",
          minWidth: 225,
          maxWidth: 225,
          width: 225,
        },
      ],
      position: "right",
    };
  }, []);

  return (
    <div className="flex flex-col gap-3 w-full">
      {data && data[0] ? (
        <>
          <p className="text-primary mb-1 flex align-middle items-center">
            <ChevronRight size={20} className="mr-.5" /> Retrieved from database
            by SQL query
          </p>
          <div
            className={"ag-theme-custom"}
            style={{ height: containerHeight, width: "100%" }}
          >
            <AgGridReact
              rowData={data}
              rowSelection="multiple"
              rowMultiSelectWithClick
              pagination
              enableCharts
              enableRangeSelection
              sideBar={sideBar}
              enableRangeHandle
              onGridReady={onGridReady}
              groupAllowUnbalanced
              statusBar={statusBar}
              reactiveCustomComponents
              autoGroupColumnDef={{ filter: "agGroupColumnFilter" }}
              rowGroupPanelShow="always"
              tooltipShowDelay={1250}
              paginationPageSize={20}
              columnDefs={Object.keys(data[0]).map((key, index) => {
                if (index === 0) {
                  return {
                    field: key,
                    headerName: key,
                    pivot: true,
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
                    pivot: true,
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
        </>
      ) : (
        <>
          <p className="text-red-700 mb-1 flex align-middle items-center">
            <ChevronRight size={20} className="mr-.5" /> No data returned
          </p>
          <p className="text-muted-foreground/50 text-xs">{query}</p>
        </>
      )}
    </div>
  );
};
